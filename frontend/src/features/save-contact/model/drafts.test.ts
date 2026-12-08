// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from 'vitest';
import { clearContactEditDraft } from '@/entities/contact';
import { contactDraftKey, readContactDraft, removeContactDraft, writeContactDraft } from './drafts';
import { contactFormValues } from './form';

function draft(fullName: string, version: number | null) {
  return { values: { ...contactFormValues(), fullName }, version };
}

beforeEach(() => localStorage.clear());

describe('contact drafts', () => {
  it('stores creation separately from edits and keeps each edit version', () => {
    const create = draft('Новый контакт', null);
    const firstEdit = draft('Правки первого контакта', 2);
    const secondEdit = draft('Правки второго контакта', 5);

    writeContactDraft(contactDraftKey(), create);
    writeContactDraft(contactDraftKey(42), firstEdit);
    writeContactDraft(contactDraftKey(43), secondEdit);

    expect(readContactDraft(contactDraftKey(), false)).toMatchObject(create);
    expect(readContactDraft(contactDraftKey(42), true)).toMatchObject(firstEdit);
    expect(readContactDraft(contactDraftKey(43), true)).toMatchObject(secondEdit);

    clearContactEditDraft(42);

    expect(readContactDraft(contactDraftKey(42), true)).toBeUndefined();
    expect(readContactDraft(contactDraftKey(), false)).toMatchObject(create);
    expect(readContactDraft(contactDraftKey(43), true)).toMatchObject(secondEdit);
  });

  it('preserves a newer draft when an earlier submission finishes', () => {
    const key = contactDraftKey(42);
    const submitted = writeContactDraft(key, draft('Отправленные правки', 2));
    const newer = draft('Более свежие правки', 2);
    const replacement = writeContactDraft(key, newer);

    removeContactDraft(key, submitted);

    expect(readContactDraft(key, true)).toMatchObject(newer);

    removeContactDraft(key, replacement);

    expect(readContactDraft(key, true)).toBeUndefined();
  });
});
