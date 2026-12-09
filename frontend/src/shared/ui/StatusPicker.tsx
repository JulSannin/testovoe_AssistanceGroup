import type { CSSProperties } from 'react';
import { useStatusPicker } from './useStatusPicker';
import styles from './StatusPicker.module.css';

type StatusPickerProps<Option extends string> = {
  id: string;
  labelId: string;
  options: readonly Option[];
  value: Option | '';
  onChange: (value: Option) => void;
  onBlur: () => void;
  triggerRef: (element: HTMLButtonElement | null) => void;
  optionStyles?: Readonly<Record<Option, CSSProperties>>;
  errorId?: string;
};

export function StatusPicker<Option extends string>({
  id, labelId, options, value, onChange, onBlur, triggerRef, optionStyles, errorId,
}: StatusPickerProps<Option>) {
  const picker = useStatusPicker(options, onChange, onBlur);

  return (
    <div
      className={styles.picker}
      onKeyDown={picker.handleKey}
      onBlur={picker.handleBlur}
    >
      <button
        id={id}
        ref={(element) => { picker.button.current = element; triggerRef(element); }}
        type="button"
        className={styles.trigger}
        style={value ? optionStyles?.[value] : undefined}
        aria-haspopup="listbox"
        aria-expanded={picker.open}
        aria-controls={picker.open ? `${id}-options` : undefined}
        aria-labelledby={`${labelId} ${id}-value`}
        aria-invalid={Boolean(errorId)}
        aria-describedby={errorId}
        onClick={picker.toggle}
      >
        <span id={`${id}-value`}>{value || 'Выберите статус'}</span>
        <span className={styles.arrow} aria-hidden="true" />
      </button>
      {picker.open && (
        <div className={styles.menu}>
          {picker.hasSearch && (
            <input
              ref={picker.searchInput}
              type="search"
              className={styles.search}
              aria-label="Поиск статуса"
              placeholder="Поиск статуса"
              value={picker.search}
              onChange={(event) => picker.setSearch(event.currentTarget.value)}
            />
          )}
          <ul ref={picker.list} id={`${id}-options`} role="listbox" aria-labelledby={labelId}>
            {picker.visibleOptions.map((option) => (
              <li key={option} role="presentation">
                <button
                  type="button"
                  role="option"
                  tabIndex={-1}
                  style={optionStyles?.[option]}
                  aria-selected={value === option}
                  onClick={() => picker.choose(option)}
                >
                  {option}
                </button>
              </li>
            ))}
          </ul>
          {!picker.visibleOptions.length && <p role="status">Статусы не найдены</p>}
        </div>
      )}
    </div>
  );
}
