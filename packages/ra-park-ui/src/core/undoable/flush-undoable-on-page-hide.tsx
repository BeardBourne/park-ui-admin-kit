import { once } from 'es-toolkit';
import {
  AddUndoableMutationContext,
  type UndoableMutation,
  useAddUndoableMutation,
} from 'ra-core';
import { type ReactNode, useEffect, useRef } from 'react';

/**
 * Sends the undoable changes still waiting for their Undo when the page is left (`pagehide`: the tab closed, reloaded
 * or navigated away), instead of dropping them. ra-core keeps a pending undoable change in React state and runs it only
 * when its notification closes; a closed page never closes it, so the change is lost (a UI kit's `beforeunload`
 * warning, where it has one, only asks first). Wrap the pages with it, e.g. in the layout.
 *
 * Best effort: the request starts while the page unloads, which the browser may cut short, and a background tab the
 * browser discards never gets `pagehide`.
 */
export function FlushUndoableOnPageHide({ children }: { children: ReactNode }) {
  const addMutation = useAddUndoableMutation();
  // Not state: which changes are still pending matters only to the `pagehide` listener, never to a render.
  const pending = useRef(new Set<UndoableMutation>());

  useEffect(() => {
    const flush = () => {
      [...pending.current].forEach((settle) => settle({ isUndo: false }));
    };
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, []);

  // Each change settles once: flushed here, then its notification's Undo or close does nothing more.
  const add = (mutation: UndoableMutation) => {
    const settle: UndoableMutation = once((params) => {
      pending.current.delete(settle);
      mutation(params);
    });
    pending.current.add(settle);
    addMutation(settle);
  };

  return (
    <AddUndoableMutationContext.Provider value={add}>
      {children}
    </AddUndoableMutationContext.Provider>
  );
}
