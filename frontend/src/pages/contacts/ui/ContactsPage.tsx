import { ContactsList } from './ContactsList';
import styles from './ContactsPage.module.css';

export function ContactsPage() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Реестр контактов</h1>
      <ContactsList />
    </main>
  );
}
