import { domainToASCII } from 'node:url';

export const contactStatuses = ['Новый', 'В работе', 'Активный', 'Архивный'] as const;

const emailLocalAtom = /^[\p{L}\p{M}\p{N}!#$%&'*+/=?^_`{|}~-]+$/u;
const emailDomainCharacters = /^[\p{L}\p{M}\p{N}.-]+$/u;
const emailDomainLabel = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

export type ContactInput = {
  fullName: string;
  company: string;
  email: string | null;
  status: (typeof contactStatuses)[number];
};

export type Contact = ContactInput & {
  id: number;
  createdAt: string;
  version: number;
};

export type ContactFieldErrors = Partial<Record<keyof ContactInput | 'version', string>>;

function readObject(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return {};
  }

  return value as Record<string, unknown>;
}

function readText(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

function readEmail(value: unknown) {
  if (value === undefined || value === null) {
    return null;
  }

  if (typeof value !== 'string') {
    return undefined;
  }

  const email = value.trim();
  if (!email) {
    return null;
  }

  const parts = email.split('@');
  const [local, domain] = parts;
  if (parts.length !== 2 || !local.split('.').every((atom) => emailLocalAtom.test(atom))) {
    return undefined;
  }

  if (!emailDomainCharacters.test(domain)) {
    return undefined;
  }

  const labels = domainToASCII(domain).split('.');
  return labels.length > 1 && labels.every((label) => emailDomainLabel.test(label))
    ? email
    : undefined;
}

export function validateContactInput(value: unknown):
  | { ok: true; input: ContactInput }
  | { ok: false; fields: ContactFieldErrors } {
  const body = readObject(value);
  const fullName = readText(body.fullName);
  const company = readText(body.company);
  const email = readEmail(body.email);
  const status = contactStatuses.find((option) => option === body.status);

  if (!fullName || !company || email === undefined || status === undefined) {
    return {
      ok: false,
      fields: {
        fullName: fullName ? undefined : 'Укажите ФИО',
        company: company ? undefined : 'Укажите компанию',
        email: email === undefined ? 'Укажите корректный email' : undefined,
        status: status === undefined ? 'Выберите допустимый статус' : undefined,
      },
    };
  }

  return { ok: true, input: { fullName, company, email, status } };
}

export function readContactVersion(value: unknown) {
  const { version } = readObject(value);
  if (typeof version === 'number' && Number.isSafeInteger(version) && version > 0) {
    return version;
  }

  return undefined;
}
