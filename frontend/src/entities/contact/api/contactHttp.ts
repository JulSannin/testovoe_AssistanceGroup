import { z } from 'zod';
import { contactSchema } from '../model/contact';

const errorSchema = z.object({
  message: z.string().optional(),
  fields: z.record(z.string(), z.string()).optional(),
  current: contactSchema.optional(),
});

export class ContactRequestError extends Error {
  readonly status: number;
  readonly details: z.infer<typeof errorSchema> | undefined;

  constructor(status: number, details: z.infer<typeof errorSchema> | undefined) {
    super(details?.message ?? `Contacts request failed with status ${status}`);
    this.status = status;
    this.details = details;
  }
}

export async function requestContact(path: string, options: RequestInit) {
  const response = await fetch(`/api/contacts${path}`, options);
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => undefined);
    throw new ContactRequestError(response.status, errorSchema.safeParse(body).data);
  }

  return response;
}

export async function requestContactData<T>(path: string, schema: z.ZodType<T>, options: RequestInit) {
  const response = await requestContact(path, options);
  const body: unknown = await response.json();
  return schema.parse(body);
}
