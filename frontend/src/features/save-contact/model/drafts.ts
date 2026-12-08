import { z } from 'zod';
import { contactEditDraftKey } from '@/entities/contact';
import { contactDraftValuesSchema } from './form';

const draftSchema = z.object({
  values: contactDraftValuesSchema,
  version: z.int().positive().nullable(),
  previous: contactDraftValuesSchema.nullable().optional(),
});

type Draft = z.infer<typeof draftSchema>;

export function contactDraftKey(id?: number) {
  return id === undefined ? 'contacts:draft:create' : contactEditDraftKey(id);
}

export function readContactDraft(key: string, editing: boolean) {
  try {
    const snapshot = localStorage.getItem(key);
    if (snapshot === null) return undefined;

    const draft = draftSchema.safeParse(JSON.parse(snapshot)).data;
    return draft && (draft.version !== null) === editing ? { ...draft, snapshot } : undefined;
  } catch {
    return undefined;
  }
}

export function writeContactDraft(key: string, draft: Draft) {
  try {
    const snapshot = JSON.stringify(draft);
    localStorage.setItem(key, snapshot);
    return snapshot;
  } catch {
    return null;
  }
}

export function removeContactDraft(key: string, expected: string | null) {
  if (expected === null) return;

  try {
    if (localStorage.getItem(key) === expected) {
      localStorage.removeItem(key);
    }
  } catch {
    // Storage can be unavailable even when the form was saved successfully.
  }
}
