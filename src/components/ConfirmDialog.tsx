'use client';

import React, { useId, useLayoutEffect, useRef } from 'react';

interface ConfirmDialogProps {
  title: string;
  /** What will be lost and what stays. */
  children: React.ReactNode;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}

/** True when a pointer event landed outside the dialog's box, i.e. on its ::backdrop. */
function isOutside(e: React.PointerEvent<HTMLDialogElement>): boolean {
  const r = e.currentTarget.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
}

/**
 * Confirmation before something that cannot be undone (new sheet, score reset).
 *
 * A native modal <dialog>: the browser makes the page inert, keeps focus
 * inside, closes on Esc or the back gesture, and returns focus to the button that opened it.
 * Every way of closing ends in the `close` event; the button that closed it
 * (if any) is in `returnValue`.
 */
export function ConfirmDialog({
  title,
  children,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const titleId = useId();
  const descId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const pressedOutsideRef = useRef(false);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    // Start on the safe choice
    cancelRef.current?.focus();
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    const choice = dialog?.returnValue ?? '';
    if (dialog) dialog.returnValue = '';
    if (choice === 'confirm') onConfirm();
    else onCancel();
  };

  // Click-outside for browsers without `closedby` (Safari). Both the press and
  // the release must be outside, so a drag that ends on the backdrop does not close it.
  const supportsClosedBy =
    typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype;
  const fallbackLightDismiss = supportsClosedBy
    ? {}
    : {
        onPointerDown: (e: React.PointerEvent<HTMLDialogElement>) => {
          pressedOutsideRef.current = isOutside(e);
        },
        onPointerUp: (e: React.PointerEvent<HTMLDialogElement>) => {
          if (pressedOutsideRef.current && isOutside(e)) e.currentTarget.close();
        },
      };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClose={handleClose}
      {...fallbackLightDismiss}
      className="paper-sheet paper-dots m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-line-soft p-5 text-ink shadow-[0_20px_50px_rgba(35,28,20,0.3)] backdrop:bg-scrim/35 backdrop:backdrop-blur-[2px] sm:p-6"
    >
      <div className="rounded-lg border border-dashed border-line-soft bg-paper-raised/75 p-4">
        <h2
          id={titleId}
          className="font-[family-name:var(--font-hand-display)] text-2xl font-bold text-ink"
        >
          {title}
        </h2>
        <p
          id={descId}
          className="mt-2 text-sm leading-relaxed text-muted sm:text-base"
        >
          {children}
        </p>
        <form method="dialog" className="mt-4 flex flex-wrap items-center justify-end gap-2">
          <button
            ref={cancelRef}
            value="cancel"
            className="cursor-pointer rounded-full border border-line bg-paper-raised px-4 py-1.5 text-sm font-medium text-ink-soft transition hover:border-muted focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ink-x/50 sm:text-base"
          >
            {cancelLabel}
          </button>
          <button
            value="confirm"
            className="cursor-pointer rounded-full border border-ink-o bg-ink-o px-4 py-1.5 text-sm font-medium text-paper-raised shadow-xs transition hover:bg-ink-o-strong focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ink-x/50 sm:text-base"
          >
            {confirmLabel}
          </button>
        </form>
      </div>
    </dialog>
  );
}
