import { act, render } from '@testing-library/react';
import {
  CoreAdminContext,
  type UndoableMutation,
  useAddUndoableMutation,
  useTakeUndoableMutation,
} from 'ra-core';
import { describe, expect, it, vi } from 'vitest';
import { FlushUndoableOnPageHide } from './flush-undoable-on-page-hide';

/** A page that adds one undoable change, and hands out the queue's taker as a notification would use it. */
const setup = (mutation: UndoableMutation) => {
  const taken: { take?: ReturnType<typeof useTakeUndoableMutation> } = {};

  function AddsOne() {
    const add = useAddUndoableMutation();
    return <button onClick={() => add(mutation)}>save</button>;
  }

  function Notification() {
    taken.take = useTakeUndoableMutation();
    return null;
  }
  const view = render(
    <CoreAdminContext>
      <Notification />
      <FlushUndoableOnPageHide>
        <AddsOne />
      </FlushUndoableOnPageHide>
    </CoreAdminContext>
  );
  act(() => view.getByText('save').click());
  return taken;
};

describe('FlushUndoableOnPageHide', () => {
  it('sends a pending change when the page is hidden, once', () => {
    const mutation = vi.fn<UndoableMutation>();
    const taken = setup(mutation);

    act(() => {
      window.dispatchEvent(new Event('pagehide'));
    });
    expect(mutation).toHaveBeenCalledExactlyOnceWith({ isUndo: false });

    // The notification closing later changes nothing.
    act(() => taken.take?.()?.({ isUndo: true }));
    expect(mutation).toHaveBeenCalledTimes(1);
  });

  it('leaves a change its notification already settled', () => {
    const mutation = vi.fn<UndoableMutation>();
    const taken = setup(mutation);

    act(() => taken.take?.()?.({ isUndo: true }));
    act(() => {
      window.dispatchEvent(new Event('pagehide'));
    });
    expect(mutation).toHaveBeenCalledExactlyOnceWith({ isUndo: true });
  });
});
