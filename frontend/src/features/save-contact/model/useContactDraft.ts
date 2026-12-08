import { useRef, useState } from 'react';
import type { Contact } from '@/entities/contact';
import { contactDraftKey, readContactDraft, removeContactDraft, writeContactDraft } from './drafts';
import { contactFormValues, type ContactFormValues } from './form';

export function useContactDraft(contact?: Contact) {
  const key = contactDraftKey(contact?.id);
  const [restored] = useState(() => readContactDraft(key, Boolean(contact)));
  const [showRestored, setShowRestored] = useState(Boolean(restored));
  const [previousValues, setPreviousValues] = useState(restored?.previous ?? null);
  const version = useRef(restored?.version ?? contact?.version ?? null);
  const snapshot = useRef(restored?.snapshot ?? null);

  function write(values: ContactFormValues, previous = previousValues) {
    const stored = writeContactDraft(key, { values, version: version.current, previous });
    if (stored !== null) snapshot.current = stored;
  }

  function clear() {
    removeContactDraft(key, snapshot.current);
    snapshot.current = null;
    version.current = contact?.version ?? null;
    setPreviousValues(null);
    setShowRestored(false);
  }

  function rebase(latest: Contact, currentValues: ContactFormValues) {
    const values = contactFormValues(latest);
    version.current = latest.version;
    setPreviousValues(currentValues);
    setShowRestored(false);
    write(values, currentValues);
    return values;
  }

  function getSaveContext() {
    return {
      target: contact ? { id: contact.id, version: version.current ?? contact.version } : null,
      draftSnapshot: snapshot.current,
    };
  }

  return {
    key,
    initialValues: restored?.values ?? contactFormValues(contact),
    restoredSnapshot: restored?.snapshot,
    showRestored,
    previousValues,
    write,
    clear,
    rebase,
    getSaveContext,
  };
}
