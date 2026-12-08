import type { Contact, ContactStatus } from '@/entities/contact';
import type { ContactSort } from '../model/contactsView';
import styles from './ContactsTable.module.css';

const columns = [
  { field: 'fullName', label: 'ФИО' },
  { field: 'company', label: 'Компания' },
  { field: 'status', label: 'Статус' },
  { field: 'createdAt', label: 'Дата создания' },
] as const;

const statusStyles = {
  Новый: styles.newStatus,
  'В работе': styles.inProgressStatus,
  Активный: styles.activeStatus,
  Архивный: styles.archivedStatus,
} satisfies Record<ContactStatus, string>;

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

type ContactsTableProps = {
  contacts: readonly Contact[];
  sort: ContactSort;
  onSort: (column: ContactSort['column']) => void;
};

export function ContactsTable({ contacts, sort, onSort }: ContactsTableProps) {
  return (
    <div className={styles.scrollArea}>
      <table className={styles.table} aria-label="Контакты">
        <thead>
          <tr>
            {columns.map(({ field, label }) => {
              const direction = sort.column === field ? sort.direction : undefined;
              const arrow = direction === 'ascending' ? '↑' : direction === 'descending' ? '↓' : '↕';

              return (
                <th scope="col" key={field} aria-sort={direction}>
                  <button type="button" className={styles.sortButton} onClick={() => onSort(field)}>
                    {label}
                    <span className={styles.sortArrow} aria-hidden="true">{arrow}</span>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {contacts.map((contact) => (
            <tr key={contact.id}>
              <td className={styles.name}>{contact.fullName}</td>
              <td>{contact.company}</td>
              <td>
                <span className={`${styles.statusBadge} ${statusStyles[contact.status]}`}>
                  {contact.status}
                </span>
              </td>
              <td>
                <time dateTime={contact.createdAt}>{dateFormatter.format(new Date(contact.createdAt))}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
