import { describe, expect, it } from 'vitest';
import { contactFormSchema, type ContactFormValues } from './form';

const validContact = {
  fullName: 'Анна Смирнова',
  company: 'Северное бюро',
  email: '',
  status: 'Новый',
} satisfies ContactFormValues;

describe('contact form validation', () => {
  it('requires a name, a company and one of the known statuses', () => {
    const result = contactFormSchema.safeParse({
      ...validContact,
      fullName: '  ',
      company: '',
      status: '',
    });

    expect(result.error?.issues.map(({ path }) => path[0])).toEqual(['fullName', 'company', 'status']);
    expect(contactFormSchema.safeParse({ ...validContact, status: 'Неизвестный' }).success).toBe(false);
  });

  it('trims text and treats an empty email as null', () => {
    const parsed = contactFormSchema.parse({
      ...validContact,
      fullName: '  Анна Смирнова ',
      company: ' Северное бюро  ',
      email: '  ',
    });

    expect(parsed).toEqual({ ...validContact, email: null });
  });

  it.each(['anna@example..com', 'anna@exam,ple.com'])('rejects the malformed email %s', (email) => {
    const result = contactFormSchema.safeParse({ ...validContact, email });
    expect(result.error?.issues.map(({ path }) => path[0])).toEqual(['email']);
  });

  it('accepts and preserves an international email address', () => {
    const parsed = contactFormSchema.parse({ ...validContact, email: '  анна+работа@пример.рф  ' });
    expect(parsed.email).toBe('анна+работа@пример.рф');
  });
});
