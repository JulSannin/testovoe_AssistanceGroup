import { useMutation, useMutationState, useQueryClient } from '@tanstack/react-query';
import { clearContactEditDraft, contactDetailKey, contactsListKey, deleteContact } from '@/entities/contact';
import type { Contact } from '@/entities/contact';

const contactDeletionKey = (id: number | null) => ['contacts', 'delete', id] as const;

export function useContactDeletionState(id: number | null) {
  return useMutationState({
    filters: { mutationKey: contactDeletionKey(id), exact: true },
    select: ({ mutationId, state }) => ({ id: mutationId, status: state.status, error: state.error }),
  }).at(-1);
}

export function useDeleteContact(id: number, onDeleted?: () => void) {
  const client = useQueryClient();
  const mutationKey = contactDeletionKey(id);
  const state = useContactDeletionState(id);
  const { mutate } = useMutation({
    mutationKey,
    networkMode: 'always',
    mutationFn: deleteContact,
    onSuccess: async (_result, deletedId) => {
      const detail = { queryKey: contactDetailKey(deletedId), exact: true };
      const list = { queryKey: contactsListKey, exact: true };
      await Promise.all([client.cancelQueries(detail), client.cancelQueries(list)]);
      onDeleted?.();
      client.setQueryData<Contact[]>(contactsListKey, (contacts) => contacts?.filter(({ id }) => id !== deletedId));
      client.removeQueries(detail);
      clearContactEditDraft(deletedId);
      void client.invalidateQueries(list);
    },
  });

  function remove() {
    if (client.isMutating({ mutationKey, exact: true }) === 0) mutate(id);
  }

  return { remove, pending: state?.status === 'pending', failed: state?.status === 'error' };
}
