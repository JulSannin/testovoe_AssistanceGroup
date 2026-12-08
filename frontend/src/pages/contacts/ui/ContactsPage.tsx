import { useLayoutEffect, useRef, useState } from 'react';
import { SaveContactForm } from '@/features/save-contact';
import { Button, Dialog } from '@/shared/ui';
import { useContactNavigation } from '../model/contactNavigation';
import { useSavedNotice } from '../model/useSavedNotice';
import { ContactDialog } from './ContactDialog';
import { ContactsList } from './ContactsList';
import styles from './ContactsPage.module.css';

export function ContactsPage() {
  const { locationKey, isContactOpen, contactId, getContactUrl, openContact, closeContact } = useContactNavigation();
  const { notice, clearNotice, showNotice } = useSavedNotice();
  const [createOpen, setCreateOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    setCreateOpen(false);
    if (isContactOpen) clearNotice();
  }, [locationKey, isContactOpen, clearNotice]);

  function closeCreate() {
    setCreateOpen(false);
  }

  function contactSaved(close: () => void) {
    close();
    showNotice();
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Реестр контактов</h1>
        <Button
          variant="primary"
          onClick={(event) => {
            event.currentTarget.focus();
            clearNotice();
            setCreateOpen(true);
          }}
        >
          Создать
        </Button>
      </header>
      <ContactsList searchRef={searchRef} getContactUrl={getContactUrl} onOpenContact={openContact} />
      {isContactOpen && (
        <ContactDialog
          key={locationKey}
          contactId={contactId}
          fallbackFocus={searchRef}
          onClose={closeContact}
          onSaved={() => contactSaved(closeContact)}
        />
      )}
      {createOpen && !isContactOpen && (
        <Dialog title="Новый контакт" onClose={closeCreate}>
          <SaveContactForm
            onCancel={closeCreate}
            onSaved={() => contactSaved(closeCreate)}
          />
        </Dialog>
      )}
      <div role="status" className={styles.notice}>
        {notice > 0 && <span key={notice}>Контакт сохранён</span>}
      </div>
    </main>
  );
}
