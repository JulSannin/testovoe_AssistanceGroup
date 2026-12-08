import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { ContactRequestError, type Contact, type ContactFields } from '@/entities/contact';
import { contactFormSchema, contactFormValues, type ContactFormValues } from './form';
import { useContactDraft } from './useContactDraft';
import { useSaveContact } from './useSaveContact';

const fieldNames = ['fullName', 'company', 'email', 'status'] as const;

export function useSaveContactForm(contact: Contact | undefined, onSaved: () => void) {
  const draft = useContactDraft(contact);
  const { mutation, saving, resumedSave, forgetResumedSave, hasPendingSave } =
    useSaveContact(draft.key, draft.restoredSnapshot);
  const { control, getValues, handleSubmit, register, reset, setError, setFocus, formState } =
    useForm<ContactFormValues, undefined, ContactFields>({
      defaultValues: draft.initialValues,
      resolver: zodResolver(contactFormSchema),
    });

  const notifiedOfResumedSave = useRef(false);
  const resumedDraftSaved = resumedSave?.status === 'success';

  useEffect(() => {
    if (resumedDraftSaved && !notifiedOfResumedSave.current) {
      notifiedOfResumedSave.current = true;
      onSaved();
    }
  }, [resumedDraftSaved, onSaved]);

  const failure = mutation.error ?? resumedSave?.error;
  const error = failure instanceof ContactRequestError ? failure : null;
  const blocked = error?.status === 409 || error?.status === 404;

  function clearDraft() {
    draft.clear();
    reset(contactFormValues());
    forgetResumedSave();
    mutation.reset();
  }

  function rebaseDraft(latest: Contact) {
    reset(draft.rebase(latest, getValues()));
    forgetResumedSave();
    mutation.reset();
  }

  function persistValues(changed: Partial<ContactFormValues>) {
    draft.write({ ...getValues(), ...changed });
  }

  const submit = handleSubmit(async (fields) => {
    if (blocked || resumedDraftSaved || hasPendingSave()) return;
    forgetResumedSave();

    try {
      await mutation.mutateAsync({ fields, ...draft.getSaveContext() }, {
        onSuccess: onSaved,
        onError: (failure) => {
          if (!(failure instanceof ContactRequestError) || !failure.details?.fields) return;
          for (const name of fieldNames) {
            const message = failure.details.fields[name];
            if (message) setError(name, { type: 'server', message });
          }
        },
      });
    } catch {
      // The form shows the mutation error below its fields.
    }
  });

  return {
    fields: { control, register, errors: formState.errors, onChange: persistValues },
    setFocus,
    submit,
    clearDraft,
    rebaseDraft,
    showRestored: draft.showRestored,
    previousValues: draft.previousValues,
    current: error?.status === 409 ? error.details?.current : undefined,
    failureMessage: failure ? error?.details?.message ?? 'Не удалось сохранить контакт. Повторите попытку.' : null,
    busy: formState.isSubmitting || saving || resumedDraftSaved,
    blocked,
  };
}
