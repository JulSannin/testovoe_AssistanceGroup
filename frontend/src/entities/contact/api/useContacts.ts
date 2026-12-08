import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { contactSchema } from '../model/contact';

const contactsSchema = z.array(contactSchema);

export function useContacts() {
  return useQuery({
    queryKey: ['contacts', 'list'],
    queryFn: async ({ signal }) => {
      const response = await fetch('/api/contacts', { signal });
      if (!response.ok) {
        throw new Error(`Contacts request failed with status ${response.status}`);
      }

      const data: unknown = await response.json();
      return contactsSchema.parse(data);
    },
    refetchInterval: 60_000,
    retry: 1,
  });
}
