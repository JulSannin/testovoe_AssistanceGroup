import type { Contact } from '@/entities/contact';
import type { ContactSort } from '../model/contactsView';
import { ContactsTableHeader } from './ContactsTableHeader';
import { ContactsTableRow } from './ContactsTableRow';
import styles from './ContactsTable.module.css';

type ContactsTableProps = {
  contacts: readonly Contact[];
  sort: ContactSort;
  onSort: (column: ContactSort['column']) => void;
  getContactUrl: (id: number) => string;
  onOpenContact: (id: number) => void;
  focusSearch: () => void;
};

export function ContactsTable({ contacts, sort, onSort, getContactUrl, onOpenContact, focusSearch }: ContactsTableProps) {
  return (
    <div className={styles.scrollArea}>
      <table className={styles.table} aria-label="Контакты">
        <ContactsTableHeader sort={sort} onSort={onSort} />
        <tbody>
          {contacts.map((contact) => (
            <ContactsTableRow
              key={contact.id}
              contact={contact}
              href={getContactUrl(contact.id)}
              onOpen={() => onOpenContact(contact.id)}
              focusSearch={focusSearch}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
