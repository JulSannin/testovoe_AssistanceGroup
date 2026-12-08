import { z } from 'zod';

export const contactStatuses = ['Новый', 'В работе', 'Активный', 'Архивный'] as const;
export type ContactStatus = (typeof contactStatuses)[number];

export const contactSchema = z.object({
  id: z.int().positive(),
  fullName: z.string(),
  company: z.string(),
  email: z.string().nullable(),
  status: z.enum(contactStatuses),
  createdAt: z.iso.datetime({ offset: true }),
  version: z.int().positive(),
});

export type Contact = z.infer<typeof contactSchema>;
export type ContactFields = Pick<Contact, 'fullName' | 'company' | 'email' | 'status'>;
