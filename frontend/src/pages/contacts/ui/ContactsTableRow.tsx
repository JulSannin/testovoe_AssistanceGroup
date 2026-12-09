import { useRef } from 'react';
import { contactStatusColors, formatContactDate, type Contact } from '@/entities/contact';
import { DeleteContactButton } from '@/features/delete-contact';
import styles from './ContactsTable.module.css';

type ContactsTableRowProps = {
  contact: Contact;
  href: string;
  onOpen: () => void;
  focusSearch: () => void;
};

export function ContactsTableRow({ contact, href, onOpen, focusSearch }: ContactsTableRowProps) {
  const rowRef = useRef<HTMLTableRowElement>(null);

  function focusAfterDelete() {
    const row = rowRef.current;
    if (!row?.contains(document.activeElement)) return;

    const neighboringLink = row.nextElementSibling?.querySelector<HTMLAnchorElement>('a[href]')
      ?? row.previousElementSibling?.querySelector<HTMLAnchorElement>('a[href]');
    if (neighboringLink) neighboringLink.focus();
    else focusSearch();
  }

  return (
    <tr ref={rowRef} onClick={(event) => {
      if (event.target instanceof Element && event.target.closest('a, button')) return;
      event.currentTarget.querySelector('a')?.focus({ preventScroll: true });
      onOpen();
    }}>
      <td className={styles.name}>
        <a
          href={href}
          onClick={(event) => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            event.currentTarget.focus({ preventScroll: true });
            onOpen();
          }}
        >
          {contact.fullName}
        </a>
      </td>
      <td>{contact.company}</td>
      <td>
        <span className={styles.statusBadge} style={contactStatusColors[contact.status]}>{contact.status}</span>
      </td>
      <td>
        <time dateTime={contact.createdAt}>{formatContactDate(contact.createdAt)}</time>
      </td>
      <td className={styles.actionsCell} onClick={(event) => event.stopPropagation()}>
        <DeleteContactButton id={contact.id} fullName={contact.fullName} onDeleted={focusAfterDelete} />
      </td>
    </tr>
  );
}
