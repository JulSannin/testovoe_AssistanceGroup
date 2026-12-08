import { ContactDetails, type Contact } from '@/entities/contact';
import { Button } from '@/shared/ui';
import type { ContactFormValues } from '../model/form';
import styles from './SaveContactForm.module.css';

type ContactComparisonProps = {
  current: Contact | undefined;
  previous: ContactFormValues | null;
  onRebase: (latest: Contact) => void;
};

export function ContactComparison({ current, previous, onRebase }: ContactComparisonProps) {
  const contact = current ?? previous;
  if (!contact) return null;

  return (
    <aside className={styles.comparison}>
      <h3>{current ? 'Актуальная запись' : 'Ваши правки до обновления'}</h3>
      <ContactDetails contact={contact} />
      {current && <Button onClick={() => onRebase(current)}>Начать с актуальной версии</Button>}
    </aside>
  );
}
