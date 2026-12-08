import { useId, useLayoutEffect, useRef } from 'react';
import type { ReactNode, RefObject } from 'react';
import styles from './Dialog.module.css';

type DialogProps = {
  title: string;
  onClose: () => void;
  fallbackFocus?: RefObject<HTMLElement | null>;
  children: ReactNode;
};

export function Dialog({ title, onClose, fallbackFocus, children }: DialogProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const opener = document.activeElement;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('[data-dialog-initial-focus]')?.focus();

    return () => {
      dialog.close();
      const target = opener instanceof HTMLElement && opener.isConnected && opener !== document.body
        ? opener
        : fallbackFocus?.current;
      target?.focus({ preventScroll: true });
    };
  }, [fallbackFocus]);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header className={styles.header}>
        <h2 id={titleId}>{title}</h2>
        <button type="button" className={styles.close} aria-label="Закрыть" onClick={onClose}>×</button>
      </header>
      {children}
    </dialog>
  );
}
