import { useState } from 'react';
import type { RefObject } from 'react';
import { useContacts } from '@/entities/contact';
import type { ContactStatus } from '@/entities/contact';
import { getVisibleContacts } from '../model/contactsView';
import type { ContactSort } from '../model/contactsView';
import { ContactsFilters } from './ContactsFilters';
import { ContactsTable } from './ContactsTable';
import styles from './ContactsList.module.css';

type ContactsListProps = {
  searchRef: RefObject<HTMLInputElement | null>;
  getContactUrl: (id: number) => string;
  onOpenContact: (id: number) => void;
};

export function ContactsList({ searchRef, getContactUrl, onOpenContact }: ContactsListProps) {
  const query = useContacts();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<ContactStatus | ''>('');
  const [sort, setSort] = useState<ContactSort>({ column: 'createdAt', direction: 'descending' });
  const contacts = query.data;
  const visibleContacts = contacts ? getVisibleContacts(contacts, search, status, sort) : [];

  function sortBy(column: ContactSort['column']) {
    setSort((current) => ({
      column,
      direction: current.column === column && current.direction === 'ascending'
        ? 'descending'
        : 'ascending',
    }));
  }

  return (
    <section className={styles.panel} aria-label="Список контактов">
      <ContactsFilters search={search} searchRef={searchRef} status={status} onSearch={setSearch} onStatus={setStatus} />

      {query.isPending && (
        <p className={styles.message} role="status">
          {query.isPaused ? 'Ожидаем подключения к сети…' : 'Загружаем контакты…'}
        </p>
      )}
      {query.isError && (
        <div className={styles.error}>
          <p role="alert">{contacts ? 'Не удалось обновить контакты.' : 'Не удалось загрузить контакты.'}</p>
          <button type="button" disabled={query.isFetching} onClick={() => void query.refetch()}>
            Повторить
          </button>
        </div>
      )}
      {contacts && (
        <ContactsTable
          contacts={visibleContacts}
          sort={sort}
          onSort={sortBy}
          getContactUrl={getContactUrl}
          onOpenContact={onOpenContact}
          focusSearch={() => searchRef.current?.focus({ preventScroll: true })}
        />
      )}
      {contacts && visibleContacts.length === 0 && (
        <p className={styles.message} role="status">
          {contacts.length ? 'Контакты не найдены' : 'Контактов пока нет'}
        </p>
      )}
    </section>
  );
}
