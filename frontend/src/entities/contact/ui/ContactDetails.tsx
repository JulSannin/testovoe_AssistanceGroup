import { formatContactDate } from '../lib/formatContactDate';
import styles from './ContactDetails.module.css';

type ContactDetailsProps = {
  contact: {
    fullName: string;
    company: string;
    email: string | null;
    status: string;
    createdAt?: string;
  };
};

export function ContactDetails({ contact }: ContactDetailsProps) {
  return (
    <dl className={styles.details}>
      <div><dt>ФИО</dt><dd>{contact.fullName || '—'}</dd></div>
      <div><dt>Компания</dt><dd>{contact.company || '—'}</dd></div>
      <div><dt>Email</dt><dd>{contact.email || '—'}</dd></div>
      <div><dt>Статус</dt><dd>{contact.status || '—'}</dd></div>
      {contact.createdAt && (
        <div>
          <dt>Дата создания</dt>
          <dd><time dateTime={contact.createdAt}>{formatContactDate(contact.createdAt)}</time></dd>
        </div>
      )}
    </dl>
  );
}
