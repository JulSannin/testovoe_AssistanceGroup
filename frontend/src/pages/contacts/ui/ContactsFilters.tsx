import type { RefObject } from 'react';
import { contactStatuses, type ContactStatus } from '@/entities/contact';
import styles from './ContactsList.module.css';

type ContactsFiltersProps = {
  search: string;
  searchRef: RefObject<HTMLInputElement | null>;
  status: ContactStatus | '';
  onSearch: (value: string) => void;
  onStatus: (value: ContactStatus | '') => void;
};

export function ContactsFilters({ search, searchRef, status, onSearch, onStatus }: ContactsFiltersProps) {
  return (
    <div className={styles.filters}>
      <label className={styles.search}>
        <span>Поиск</span>
        <input
          ref={searchRef}
          type="search"
          placeholder="ФИО, компания или статус"
          value={search}
          onChange={(event) => onSearch(event.currentTarget.value)}
        />
      </label>
      <label>
        <span>Статус</span>
        <select
          value={status}
          onChange={(event) => {
            const selected = event.currentTarget.value;
            onStatus(contactStatuses.find((option) => option === selected) ?? '');
          }}
        >
          <option value="">Все статусы</option>
          {contactStatuses.map((option) => <option key={option}>{option}</option>)}
        </select>
      </label>
    </div>
  );
}
