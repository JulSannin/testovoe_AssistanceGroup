import type { ContactSort } from '../model/contactsView';
import styles from './ContactsTable.module.css';

const columns = [
  { field: 'fullName', label: 'ФИО' },
  { field: 'company', label: 'Компания' },
  { field: 'status', label: 'Статус' },
  { field: 'createdAt', label: 'Дата создания' },
] as const;

const sortArrows = { ascending: '↑', descending: '↓' };

type ContactsTableHeaderProps = {
  sort: ContactSort;
  onSort: (column: ContactSort['column']) => void;
};

export function ContactsTableHeader({ sort, onSort }: ContactsTableHeaderProps) {
  return (
    <thead>
      <tr>
        {columns.map(({ field, label }) => {
          const direction = sort.column === field ? sort.direction : undefined;
          return (
            <th scope="col" key={field} aria-sort={direction}>
              <button type="button" className={styles.sortButton} onClick={() => onSort(field)}>
                {label}
                <span className={styles.sortArrow} aria-hidden="true">{direction ? sortArrows[direction] : '↕'}</span>
              </button>
            </th>
          );
        })}
        <th scope="col" className={styles.actionsCell}>Действия</th>
      </tr>
    </thead>
  );
}
