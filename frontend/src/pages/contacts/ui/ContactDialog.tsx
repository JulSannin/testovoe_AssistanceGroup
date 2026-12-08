import { useState } from 'react';
import { ContactDetails, ContactRequestError, useContact } from '@/entities/contact';
import type { Contact } from '@/entities/contact';
import { SaveContactForm } from '@/features/save-contact';
import { Button, Dialog } from '@/shared/ui';
import styles from './ContactDialog.module.css';

type ContactDialogProps = {
  contactId: number | null;
  onClose: () => void;
  onSaved: () => void;
};

export function ContactDialog({ contactId, onClose, onSaved }: ContactDialogProps) {
  const contact = useContact(contactId);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [openingEditor, setOpeningEditor] = useState(false);
  const notFound = contactId === null || (contact.error instanceof ContactRequestError && contact.error.status === 404);

  async function startEditing() {
    setOpeningEditor(true);
    try {
      const result = await contact.refetch({ cancelRefetch: false });
      if (result.isSuccess) setEditing(result.data);
    } finally {
      setOpeningEditor(false);
    }
  }

  return (
    <Dialog title={editing ? 'Редактирование контакта' : 'Карточка контакта'} onClose={onClose}>
      {editing ? (
        <SaveContactForm contact={editing} onCancel={onClose} onSaved={onSaved} />
      ) : notFound ? (
        <p className={styles.message} role="status">Контакт не найден.</p>
      ) : contact.isPending ? (
        <p className={styles.message} role="status">
          {contact.isPaused ? 'Ожидаем подключения к сети…' : 'Загружаем контакт…'}
        </p>
      ) : contact.isError ? (
        <div className={styles.feedback}>
          <p role="alert" className={styles.message}>Не удалось загрузить контакт.</p>
          <Button disabled={contact.isFetching} onClick={() => void contact.refetch()}>Повторить</Button>
        </div>
      ) : (
        <>
          <ContactDetails contact={contact.data} />
          <footer className={styles.actions}>
            <Button variant="primary" disabled={openingEditor} onClick={() => void startEditing()}>
              {openingEditor ? 'Загружаем…' : 'Редактировать'}
            </Button>
          </footer>
        </>
      )}
    </Dialog>
  );
}
