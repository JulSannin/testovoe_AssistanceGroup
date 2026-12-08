import type { RefObject } from 'react';
import { ContactDetails } from '@/entities/contact';
import { DeleteContactButton } from '@/features/delete-contact';
import { SaveContactForm } from '@/features/save-contact';
import { Button, Dialog } from '@/shared/ui';
import { useContactDialog } from '../model/useContactDialog';
import styles from './ContactDialog.module.css';

type ContactDialogProps = {
  contactId: number | null;
  fallbackFocus: RefObject<HTMLElement | null>;
  onClose: () => void;
  onSaved: () => void;
};

export function ContactDialog({ contactId, fallbackFocus, onClose, onSaved }: ContactDialogProps) {
  const { contactQuery, editing, openingEditor, notFound, deleting, startEditing } = useContactDialog(contactId, onClose);

  return (
    <Dialog
      title={editing ? 'Редактирование контакта' : 'Карточка контакта'}
      onClose={onClose}
      fallbackFocus={fallbackFocus}
    >
      {editing ? (
        <SaveContactForm contact={editing} onCancel={onClose} onSaved={onSaved} />
      ) : notFound ? (
        <p className={styles.message} role="status">Контакт не найден.</p>
      ) : contactQuery.isPending ? (
        <p className={styles.message} role="status">
          {contactQuery.isPaused ? 'Ожидаем подключения к сети…' : 'Загружаем контакт…'}
        </p>
      ) : contactQuery.isError ? (
        <div className={styles.feedback}>
          <p role="alert" className={styles.message}>Не удалось загрузить контакт.</p>
          <Button disabled={contactQuery.isFetching} onClick={() => void contactQuery.refetch()}>Повторить</Button>
        </div>
      ) : (
        <>
          <ContactDetails contact={contactQuery.data} />
          <footer className={styles.actions}>
            <DeleteContactButton id={contactQuery.data.id} fullName={contactQuery.data.fullName} disabled={openingEditor} />
            <Button variant="primary" disabled={openingEditor || deleting} onClick={() => void startEditing()}>
              {openingEditor ? 'Загружаем…' : 'Редактировать'}
            </Button>
          </footer>
        </>
      )}
    </Dialog>
  );
}
