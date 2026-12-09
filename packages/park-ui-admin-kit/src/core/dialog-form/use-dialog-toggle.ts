import { useState } from 'react';

/**
 * Open/close state for a controlled record dialog: spread `dialogProps` on the dialog and call `open` from a button.
 *
 * @example
 * const { open, dialogProps } = useDialogToggle();
 * <button onClick={open}>New post</button>
 * <CreateDialog {...dialogProps}>…</CreateDialog>
 */
export const useDialogToggle = (initiallyOpen = false) => {
  const [isOpen, setOpen] = useState(initiallyOpen);
  const close = () => setOpen(false);
  return {
    isOpen,
    open: () => setOpen(true),
    close,
    dialogProps: { open: isOpen, onClose: close },
  };
};
