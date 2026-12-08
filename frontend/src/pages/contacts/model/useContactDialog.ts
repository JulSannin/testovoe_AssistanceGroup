import { useEffect, useState } from 'react';
import { ContactRequestError, useContact, type Contact } from '@/entities/contact';
import { useContactDeletionState } from '@/features/delete-contact';

export function useContactDialog(contactId: number | null, onClose: () => void) {
  const contactQuery = useContact(contactId);
  const deletion = useContactDeletionState(contactId);
  const [finishedDeletionAtOpen] = useState(deletion?.status === 'success' ? deletion.id : null);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [openingEditor, setOpeningEditor] = useState(false);
  const { error } = contactQuery;
  const notFound = contactId === null || (error instanceof ContactRequestError && error.status === 404);
  const deletedWhileOpen = deletion?.status === 'success' && deletion.id !== finishedDeletionAtOpen;

  useEffect(() => {
    if (deletedWhileOpen) onClose();
  }, [deletedWhileOpen, onClose]);

  async function startEditing() {
    setOpeningEditor(true);
    try {
      const result = await contactQuery.refetch({ cancelRefetch: false });
      if (result.isSuccess) setEditing(result.data);
    } finally {
      setOpeningEditor(false);
    }
  }

  return {
    contactQuery,
    editing,
    openingEditor,
    notFound,
    deleting: deletion?.status === 'pending',
    startEditing,
  };
}
