import { Controller } from 'react-hook-form';
import type { FieldErrors, UseFormReturn } from 'react-hook-form';
import { contactStatusColors, contactStatuses, type ContactFields } from '@/entities/contact';
import { StatusPicker } from '@/shared/ui';
import type { ContactFormValues } from '../model/form';
import styles from './SaveContactForm.module.css';

const textFields = [
  { name: 'fullName', label: 'ФИО', autoComplete: 'name' },
  { name: 'company', label: 'Компания', autoComplete: 'organization' },
  { name: 'email', label: 'Email (необязательно)', autoComplete: 'email' },
] as const;

type ContactFormFieldsProps = Pick<UseFormReturn<ContactFormValues, undefined, ContactFields>, 'control' | 'register'> & {
  id: string;
  disabled: boolean;
  errors: FieldErrors<ContactFormValues>;
  onChange: (changed: Partial<ContactFormValues>) => void;
};

export function ContactFormFields({ id, disabled, control, register, errors, onChange }: ContactFormFieldsProps) {
  return (
    <fieldset className={styles.fields} disabled={disabled}>
      {textFields.map(({ name, label, autoComplete }) => {
        const field = register(name);
        const fieldId = `${id}-${name}`;
        const message = errors[name]?.message;

        return (
          <div className={styles.field} key={name}>
            <label htmlFor={fieldId}>{label}</label>
            <input
              {...field}
              id={fieldId}
              autoComplete={autoComplete}
              inputMode={name === 'email' ? 'email' : undefined}
              data-dialog-initial-focus={name === 'fullName' ? '' : undefined}
              aria-invalid={Boolean(message)}
              aria-describedby={message ? `${fieldId}-error` : undefined}
              required={name !== 'email'}
              onChange={(event) => {
                const value = event.currentTarget.value;
                void field.onChange(event);
                onChange({ [name]: value });
              }}
            />
            {message && <span id={`${fieldId}-error`} className={styles.fieldError}>{message}</span>}
          </div>
        );
      })}

      <Controller name="status" control={control} render={({ field, fieldState }) => (
        <div className={styles.field}>
          <label id={`${id}-status-label`} htmlFor={`${id}-status`}>Статус</label>
          <StatusPicker
            id={`${id}-status`}
            labelId={`${id}-status-label`}
            options={contactStatuses}
            value={field.value}
            optionStyles={contactStatusColors}
            onChange={(status) => {
              field.onChange(status);
              onChange({ status });
            }}
            onBlur={field.onBlur}
            triggerRef={field.ref}
            errorId={fieldState.error ? `${id}-status-error` : undefined}
          />
          {fieldState.error && (
            <span id={`${id}-status-error`} className={styles.fieldError}>{fieldState.error.message}</span>
          )}
        </div>
      )} />
    </fieldset>
  );
}
