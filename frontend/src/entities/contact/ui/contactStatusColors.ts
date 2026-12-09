import type { ContactStatus } from '../model/contact';

export const contactStatusColors = {
  Новый: { backgroundColor: '#edf4ff', color: '#244e85' },
  'В работе': { backgroundColor: '#fff3dc', color: '#78490b' },
  Активный: { backgroundColor: '#e1f5ef', color: '#006658' },
  Архивный: { backgroundColor: '#edf1f5', color: '#465568' },
} satisfies Record<ContactStatus, { backgroundColor: string; color: string }>;
