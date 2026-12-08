import { z } from 'zod';
import { contactStatuses, type Contact } from '@/entities/contact';

const statusValue = z.enum([...contactStatuses, '']);
export const contactDraftValuesSchema = z.object({
  fullName: z.string(),
  company: z.string(),
  email: z.string(),
  status: statusValue,
});

const emailLocalAtom = /^[\p{L}\p{M}\p{N}!#$%&'*+/=?^_`{|}~-]+$/u;
const emailDomainCharacters = /^[\p{L}\p{M}\p{N}.-]+$/u;
const emailDomainLabel = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

function isContactEmail(email: string) {
  if (!email) return true;

  const [local, domain, extra] = email.split('@');
  if (!local || !domain || extra !== undefined || !emailDomainCharacters.test(domain)) return false;
  if (!local.split('.').every((part) => emailLocalAtom.test(part))) return false;

  try {
    const labels = new URL(`http://${domain}`).hostname.split('.');
    return labels.length > 1 && labels.every((label) => emailDomainLabel.test(label));
  } catch {
    return false;
  }
}

export const contactFormSchema = contactDraftValuesSchema.extend({
  fullName: z.string().trim().min(1, 'Укажите ФИО'),
  company: z.string().trim().min(1, 'Укажите компанию'),
  email: z.string().trim().refine(isContactEmail, 'Укажите корректный email').transform((email) => email || null),
  status: statusValue.pipe(z.enum(contactStatuses, { error: 'Выберите статус' })),
});

export type ContactFormValues = z.input<typeof contactFormSchema>;

export function contactFormValues(contact?: Contact): ContactFormValues {
  return {
    fullName: contact?.fullName ?? '',
    company: contact?.company ?? '',
    email: contact?.email ?? '',
    status: contact?.status ?? '',
  };
}
