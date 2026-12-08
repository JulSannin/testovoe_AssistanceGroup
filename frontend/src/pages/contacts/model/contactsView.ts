import type { Contact, ContactStatus } from '@/entities/contact';

export type ContactSort = {
  column: 'fullName' | 'company' | 'status' | 'createdAt';
  direction: 'ascending' | 'descending';
};

const collator = new Intl.Collator('ru-RU', { sensitivity: 'base' });

export function getVisibleContacts(
  contacts: readonly Contact[],
  search: string,
  status: ContactStatus | '',
  sort: ContactSort,
) {
  const searchTerm = search.trim().toLocaleLowerCase('ru-RU');

  return contacts
    .filter((contact) => {
      if (status && contact.status !== status) return false;
      if (!searchTerm) return true;

      return [contact.fullName, contact.company, contact.status].some((text) =>
        text.toLocaleLowerCase('ru-RU').includes(searchTerm),
      );
    })
    .sort((left, right) => {
      const { column, direction } = sort;
      const comparison = column === 'createdAt'
        ? Date.parse(left.createdAt) - Date.parse(right.createdAt)
        : collator.compare(left[column], right[column]);

      return comparison * (direction === 'ascending' ? 1 : -1) || right.id - left.id;
    });
}
