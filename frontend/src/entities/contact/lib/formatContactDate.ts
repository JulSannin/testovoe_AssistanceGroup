const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

export function formatContactDate(date: string) {
  return dateFormatter.format(new Date(date));
}
