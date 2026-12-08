// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router';
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { contactDetailKey, type Contact } from '@/entities/contact';
import { ContactsPage } from './ContactsPage';

const contact = {
  id: 42,
  fullName: 'Анна Смирнова',
  company: 'Северное бюро',
  email: null,
  status: 'Активный',
  createdAt: '2026-04-04T10:00:00.000Z',
  version: 1,
} satisfies Contact;
const contacts = [contact, { ...contact, id: 43, fullName: 'Вера Литвинова', status: 'Новый' }];

const dialogMethods = {
  showModal(this: HTMLDialogElement) {
    this.open = true;
    this.querySelector('button')?.focus();
  },
  close(this: HTMLDialogElement) {
    this.open = false;
  },
};
const patchedMethods: string[] = [];

beforeAll(() => {
  // Emulate the modal methods used by ContactsPage in jsdom.
  for (const [name, value] of Object.entries(dialogMethods)) {
    if (name in HTMLDialogElement.prototype) continue;
    Object.defineProperty(HTMLDialogElement.prototype, name, { value, configurable: true });
    patchedMethods.push(name);
  }
});

afterAll(() => {
  for (const name of patchedMethods) Reflect.deleteProperty(HTMLDialogElement.prototype, name);
});

let client: QueryClient;

beforeEach(() => {
  client = new QueryClient();
  vi.stubGlobal('fetch', vi.fn(async (path: string) => {
    if (path === '/api/contacts') return Response.json(contacts);
    if (path === '/api/contacts/42') return Response.json(contact);
    throw new Error(`Unexpected request: ${path}`);
  }));
});

afterEach(() => {
  cleanup();
  client.clear();
  vi.unstubAllGlobals();
});

function renderPage(url: string) {
  window.history.replaceState(null, '', url);
  render(
    <QueryClientProvider client={client}>
      <BrowserRouter><ContactsPage /></BrowserRouter>
    </QueryClientProvider>,
  );
}

async function traverseHistory(direction: 'back' | 'forward') {
  await act(async () => {
    const changed = new Promise<void>((resolve) => {
      window.addEventListener('popstate', () => resolve(), { once: true });
    });
    window.history[direction]();
    await changed;
  });
}

it('closes the card on browser Back and keeps the table filters and focus', async () => {
  renderPage('/contacts?source=list');
  const user = userEvent.setup();
  const search = screen.getByRole('searchbox', { name: 'Поиск' });
  const status = screen.getByRole('combobox', { name: 'Статус' });
  await user.type(search, 'сЕвЕр');
  await user.selectOptions(status, 'Активный');

  const opener = await screen.findByRole('link', { name: contact.fullName });
  await user.click(opener);
  const card = await screen.findByRole('dialog', { name: 'Карточка контакта' });
  await within(card).findByText(contact.fullName);
  expect(window.location.search).toBe('?source=list&id=42');

  await traverseHistory('back');

  expect(screen.queryByRole('dialog')).toBeNull();
  expect(window.location.search).toBe('?source=list');
  expect(search).toHaveProperty('value', 'сЕвЕр');
  expect(status).toHaveProperty('value', 'Активный');
  expect(screen.queryByRole('link', { name: 'Вера Литвинова' })).toBeNull();
  expect(document.activeElement).toBe(opener);

  await traverseHistory('forward');

  const reopened = await screen.findByRole('dialog', { name: 'Карточка контакта' });
  await within(reopened).findByText(contact.fullName);
  expect(window.location.search).toBe('?source=list&id=42');
});

it('closes a directly opened card by replacing its URL', async () => {
  renderPage('/contacts?source=direct&id=42#card');
  const user = userEvent.setup();
  const card = await screen.findByRole('dialog', { name: 'Карточка контакта' });
  const historyLength = window.history.length;

  await user.click(within(card).getByRole('button', { name: 'Закрыть' }));

  expect(screen.queryByRole('dialog')).toBeNull();
  expect(window.location.search + window.location.hash).toBe('?source=direct#card');
  expect(window.history.length).toBe(historyLength);
});

it('keeps deleted contact details out of the cache when a PUT replies late', async () => {
  const detailKey = contactDetailKey(contact.id);
  const detailUrl = `/api/contacts/${contact.id}`;
  let resolveSave!: (response: Response) => void;
  const saveReply = new Promise<Response>((resolve) => { resolveSave = resolve; });
  let deleted = false;
  const fetchContact = vi.fn(async (path: string, { method = 'GET' }: RequestInit = {}) => {
    switch (`${method} ${path}`) {
      case 'GET /api/contacts':
        return Response.json(deleted ? contacts.filter(({ id }) => id !== contact.id) : contacts);
      case `GET ${detailUrl}`:
        return deleted ? new Response(null, { status: 404 }) : Response.json(contact);
      case `PUT ${detailUrl}`:
        return saveReply;
      case `DELETE ${detailUrl}`:
        deleted = true;
        return new Response(null, { status: 204 });
      default:
        throw new Error(`Unexpected request: ${method} ${path}`);
    }
  });
  vi.stubGlobal('fetch', fetchContact);

  const user = userEvent.setup();
  renderPage(`/contacts?id=${contact.id}`);
  await user.click(await screen.findByRole('button', { name: 'Редактировать' }));
  await user.click(await screen.findByRole('button', { name: 'Сохранить' }));
  await waitFor(() => expect(fetchContact).toHaveBeenCalledWith(detailUrl, expect.objectContaining({ method: 'PUT' })));
  expect(client.getQueryData(detailKey)).toEqual(contact);

  await user.click(screen.getByRole('button', { name: 'Отмена' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  await user.click(await screen.findByRole('button', { name: `Удалить контакт ${contact.fullName}` }));
  await waitFor(() => {
    expect(fetchContact).toHaveBeenCalledWith(detailUrl, expect.objectContaining({ method: 'DELETE' }));
    expect(client.getQueryData(detailKey)).toBeUndefined();
    expect(screen.queryByRole('link', { name: contact.fullName })).toBeNull();
  });

  await act(async () => resolveSave(Response.json({ ...contact, version: 2 })));

  await waitFor(() => expect(client.isMutating()).toBe(0));
  expect(client.getQueryData(detailKey)).toBeUndefined();
  expect(screen.queryByRole('link', { name: contact.fullName })).toBeNull();
});
