import { createContext, useContext } from 'react';

export type RecordDialogContextValue = {
  isOpen: boolean;
  /** `controlled` follows the `open` prop; `route` follows the URL. */
  mode: 'controlled' | 'route';
  /** Asks to close: a form with `warnWhenUnsavedChanges` and unsaved changes asks the user first. */
  close: () => void;
  /**
   * The kit calls this once its closing animation ends. Until then the dialog keeps its record and contents mounted,
   * so they don't vanish mid-animation.
   */
  onExitComplete: () => void;
};

/** @package */
export const RecordDialogContext = createContext<
  RecordDialogContextValue | undefined
>(undefined);

/** The enclosing record dialog, or `undefined` outside one (so a button can fall back to navigating). */
export const useRecordDialog = () => useContext(RecordDialogContext);
