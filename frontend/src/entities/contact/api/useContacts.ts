import { skipToken, useQuery } from '@tanstack/react-query';
import { getContact, getContacts } from './contactRequests';
import { ContactRequestError } from './contactHttp';

export const contactsListKey = ['contacts', 'list'] as const;
export const contactDetailKey = (id: number | null) => ['contacts', 'detail', id] as const;

export function useContacts() {
  return useQuery({
    queryKey: contactsListKey,
    queryFn: ({ signal }) => getContacts(signal),
    refetchInterval: 60_000,
    retry: 1,
  });
}

export function useContact(id: number | null) {
  return useQuery({
    queryKey: contactDetailKey(id),
    queryFn: id === null ? skipToken : ({ signal }) => getContact(id, signal),
    retry: (count, error) => count < 1 && !(error instanceof ContactRequestError && error.status === 404),
  });
}
