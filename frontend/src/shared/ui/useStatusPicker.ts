import { useLayoutEffect, useRef, useState } from 'react';
import type { FocusEvent, KeyboardEvent } from 'react';

export function useStatusPicker<Option extends string>(
  options: readonly Option[],
  onChange: (value: Option) => void,
  onBlur: () => void,
) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const button = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const hasSearch = options.length > 8;
  const searchTerm = search.trim().toLocaleLowerCase('ru-RU');
  const visibleOptions = options.filter((option) => option.toLocaleLowerCase('ru-RU').includes(searchTerm));

  useLayoutEffect(() => {
    if (!open) return;
    const initial = searchInput.current
      ?? list.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')
      ?? list.current?.querySelector<HTMLButtonElement>('[role="option"]');
    initial?.focus();
  }, [open]);

  function close(restoreFocus: boolean) {
    if (restoreFocus) button.current?.focus();
    setOpen(false);
    setSearch('');
  }

  function toggle() {
    if (open) close(false);
    else setOpen(true);
  }

  function choose(option: Option) {
    onChange(option);
    onBlur();
    close(true);
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      close(false);
      onBlur();
    }
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      close(true);
      return;
    }

    if (event.key === 'Enter' && event.target === searchInput.current) {
      event.preventDefault();
      const option = visibleOptions[0];
      if (option !== undefined) choose(option);
      return;
    }

    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    if (!open) {
      setOpen(true);
      return;
    }

    const items = Array.from(list.current?.querySelectorAll<HTMLButtonElement>('[role="option"]') ?? []);
    if (!items.length) return;
    const active = items.findIndex((item) => item === document.activeElement);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const index = active === -1 ? (step === 1 ? 0 : items.length - 1) : (active + step + items.length) % items.length;
    items[index]?.focus();
  }

  return { open, button, searchInput, list, hasSearch, search, setSearch, visibleOptions, toggle, choose, handleBlur, handleKey };
}
