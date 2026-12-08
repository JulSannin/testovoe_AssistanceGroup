import { useId, useLayoutEffect } from 'react';
import type { Contact } from '@/entities/contact';
import { Button } from '@/shared/ui';
import { useSaveContactForm } from '../model/useSaveContactForm';
import { ContactComparison } from './ContactComparison';
import { ContactFormFields } from './ContactFormFields';
import styles from './SaveContactForm.module.css';

type SaveContactFormProps = {
  contact?: Contact;
  onCancel: () => void;
  onSaved: () => void;
};

export function SaveContactForm({ contact, onCancel, onSaved }: SaveContactFormProps) {
  const id = useId();
  const form = useSaveContactForm(contact, onSaved);
  const { setFocus } = form;
  const hasComparison = Boolean(form.current ?? form.previousValues);

  useLayoutEffect(() => {
    setFocus('fullName');
  }, [setFocus]);

  function focusName() {
    document.getElementById(`${id}-fullName`)?.focus();
  }

  return (
    <form onSubmit={form.submit} noValidate className={styles.form}>
      {form.showRestored && (
        <div className={styles.restored}>
          <p role="status">Восстановлены несохранённые данные</p>
          <Button
            disabled={form.busy}
            onClick={() => {
              form.clearDraft();
              focusName();
            }}
          >
            Очистить
          </Button>
        </div>
      )}

      <div className={hasComparison ? styles.comparisonLayout : undefined}>
        <ContactFormFields id={id} disabled={form.busy} {...form.fields} />
        <ContactComparison
          current={form.current}
          previous={form.previousValues}
          onRebase={(latest) => {
            form.rebaseDraft(latest);
            focusName();
          }}
        />
      </div>

      {form.failureMessage && <p className={styles.error} role="alert">{form.failureMessage}</p>}
      <footer className={styles.actions}>
        <Button onClick={onCancel}>Отмена</Button>
        <Button variant="primary" type="submit" disabled={form.busy || form.blocked}>
          {form.busy ? 'Сохраняем…' : 'Сохранить'}
        </Button>
      </footer>
    </form>
  );
}
