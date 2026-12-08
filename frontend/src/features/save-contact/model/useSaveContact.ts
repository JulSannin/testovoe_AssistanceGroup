import { useMutation, useMutationState, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { contactDetailKey, contactsListKey, saveContact } from '@/entities/contact';
import type { Contact, ContactFields } from '@/entities/contact';
import { removeContactDraft } from './drafts';

type SaveContactCommand = {
  fields: ContactFields;
  target: { id: number; version: number } | null;
  draftSnapshot: string | null;
};

export function useSaveContact(draftKey: string, restoredSnapshot?: string) {
  const queryClient = useQueryClient();
  const mutationKey = ['contacts', 'save', draftKey] as const;
  const filters = { mutationKey, exact: true };
  const [resumedId, setResumedId] = useState(() => {
    if (restoredSnapshot === undefined) return undefined;

    const pending = queryClient.getMutationCache().find<Contact, Error, SaveContactCommand>({
      ...filters,
      status: 'pending',
    });
    return pending?.state.variables?.draftSnapshot === restoredSnapshot ? pending.mutationId : undefined;
  });
  const saves = useMutationState({
    filters,
    select: ({ mutationId, state }) => ({ id: mutationId, status: state.status, error: state.error }),
  });

  const mutation = useMutation({
    mutationKey,
    networkMode: 'always',
    mutationFn: ({ fields, target }: SaveContactCommand) => saveContact(fields, target),
    onSuccess: (contact, { draftSnapshot, target }) => {
      removeContactDraft(draftKey, draftSnapshot);
      const detailKey = contactDetailKey(contact.id);
      queryClient.setQueryData<Contact>(detailKey, (cached) => {
        // A successful deletion clears the cached detail for this ID.
        if (target && cached === undefined) return undefined;
        return cached && cached.version > contact.version ? cached : contact;
      });
      void queryClient.invalidateQueries({ queryKey: detailKey });
      void queryClient.invalidateQueries({ queryKey: contactsListKey });
    },
  });

  return {
    mutation,
    saving: saves.some(({ status }) => status === 'pending'),
    resumedSave: saves.find(({ id }) => id === resumedId),
    forgetResumedSave: () => setResumedId(undefined),
    hasPendingSave: () => queryClient.isMutating(filters) > 0,
  };
}
