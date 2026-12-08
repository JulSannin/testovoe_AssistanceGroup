// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Contact } from '@/entities/contact';
import { contactDraftKey, writeContactDraft } from '../model/drafts';
import { contactFormValues } from '../model/form';
import { SaveContactForm } from './SaveContactForm';

const contact = {
  id: 42,
  fullName: 'Анна Смирнова',
  company: 'Северное бюро',
  email: null,
  status: 'Новый',
  createdAt: '2026-04-04T10:00:00.000Z',
  version: 1,
} satisfies Contact;

let client: QueryClient;

beforeEach(() => {
  client = new QueryClient();
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  client.clear();
  vi.unstubAllGlobals();
});

function renderForm(onSaved: () => void, editing?: Contact) {
  return render(
    <QueryClientProvider client={client}>
      <SaveContactForm contact={editing} onCancel={() => {}} onSaved={onSaved} />
    </QueryClientProvider>,
  );
}

function deferredResponse() {
  let resolve!: (response: Response) => void;
  const promise = new Promise<Response>((complete) => { resolve = complete; });
  return { promise, resolve };
}

it('restores unfinished input separately for creation and each contact', async () => {
  const user = userEvent.setup();
  const forms = [
    { editing: undefined, draftCompany: 'Черновик создания' },
    { editing: contact, draftCompany: 'Черновик Анны' },
    {
      editing: { ...contact, id: 43, fullName: 'Вера Литвинова', company: 'Восточное бюро' },
      draftCompany: 'Черновик Веры',
    },
  ];

  for (const { editing, draftCompany } of forms) {
    const form = renderForm(vi.fn(), editing);
    const company = screen.getByRole('textbox', { name: 'Компания' });
    expect(company).toHaveProperty('value', editing?.company ?? '');
    await user.clear(company);
    await user.type(company, draftCompany);
    form.unmount();
  }

  for (const { editing, draftCompany } of forms) {
    const form = renderForm(vi.fn(), editing);
    expect(screen.getByRole('textbox', { name: 'Компания' })).toHaveProperty('value', draftCompany);
    form.unmount();
  }
});

it('blocks saving the same draft again after reopening a pending form', async () => {
  const key = contactDraftKey();
  writeContactDraft(key, { values: contactFormValues(contact), version: null });
  const reply = deferredResponse();
  const fetchContact = vi.fn(() => reply.promise);
  vi.stubGlobal('fetch', fetchContact);
  const user = userEvent.setup();
  const first = renderForm(vi.fn());

  await user.click(screen.getByRole('button', { name: 'Сохранить' }));
  await waitFor(() => expect(fetchContact).toHaveBeenCalledOnce());
  first.unmount();

  const reopenedSaved = vi.fn();
  renderForm(reopenedSaved);
  const save = await screen.findByRole('button', { name: 'Сохраняем…' });
  expect(save).toHaveProperty('disabled', true);
  await user.click(save);
  expect(fetchContact).toHaveBeenCalledOnce();

  await act(async () => reply.resolve(Response.json(contact, { status: 201 })));

  await waitFor(() => expect(reopenedSaved).toHaveBeenCalledOnce());
  expect(localStorage.getItem(key)).toBeNull();
});
