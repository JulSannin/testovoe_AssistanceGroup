import { Button } from '@/shared/ui';
import { useDeleteContact } from '../model/contactDeletion';
import styles from './DeleteContactButton.module.css';

type DeleteContactButtonProps = {
  id: number;
  fullName: string;
  disabled?: boolean;
  onDeleted?: () => void;
};

export function DeleteContactButton({ id, fullName, disabled, onDeleted }: DeleteContactButtonProps) {
  const { remove, pending, failed } = useDeleteContact(id, onDeleted);

  return (
    <div className={styles.action}>
      <Button
        variant="danger"
        className={styles.button}
        disabled={disabled}
        aria-disabled={pending || undefined}
        aria-label={`${pending ? 'Удаляем' : 'Удалить'} контакт ${fullName}`}
        onClick={remove}
      >
        {pending ? 'Удаляем…' : 'Удалить'}
      </Button>
      {failed && <p className={styles.error} role="alert">Не удалось удалить контакт.</p>}
    </div>
  );
}
