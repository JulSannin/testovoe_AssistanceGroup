import { useState } from 'react';
import { contactStatuses, useContacts } from '@/entities/contact';
import type { ContactStatus } from '@/entities/contact';
import { getVisibleContacts } from '../model/contactsView';
import type { ContactSort } from '../model/contactsView';
import { ContactsTable } from './ContactsTable';
import styles from './ContactsList.module.css';

export function ContactsList() {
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
      <div className={styles.filters}>
        <label className={styles.search}>
          <span>Поиск</span>
          <input
            type="search"
            placeholder="ФИО, компания или статус"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
          />
        </label>
        <label>
          <span>Статус</span>
          <select
            value={status}
            onChange={(event) => {
              const selected = event.currentTarget.value;
              setStatus(contactStatuses.find((option) => option === selected) ?? '');
            }}
          >
            <option value="">Все статусы</option>
            {contactStatuses.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
      </div>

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
        <ContactsTable contacts={visibleContacts} sort={sort} onSort={sortBy} />
      )}
      {contacts && visibleContacts.length === 0 && (
        <p className={styles.message} role="status">
          {contacts.length ? 'Контакты не найдены' : 'Контактов пока нет'}
        </p>
      )}
    </section>
  );
}
