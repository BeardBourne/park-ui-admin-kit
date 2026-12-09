// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import {
  NotificationContextProvider,
  UndoableMutationsContextProvider,
  useAddUndoableMutation,
  useNotify,
} from 'ra-core';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { toaster } from '../ui/toast';
import { Notification } from './notification';

function MutationButton() {
  const [messages, setMessages] = useState<Array<string>>([]);
  const [mutationNumber, setMutationNumber] = useState(1);
  const addMutation = useAddUndoableMutation();
  const notify = useNotify();
  const handleClick = () => {
    notify(`mutation ${mutationNumber} triggered`, { undoable: true });
    addMutation(({ isUndo }) =>
      setMessages((previous) => [
        ...previous,
        isUndo
          ? `mutation ${mutationNumber} undone`
          : `mutation ${mutationNumber} executed`,
      ])
    );
    setMutationNumber((number) => number + 1);
  };
  return (
    <>
      <button type="button" onClick={handleClick}>
        Trigger mutation
      </button>
      {messages.map((message) => (
        <p key={message}>{message}</p>
      ))}
    </>
  );
}

function CustomDurationNotifyButton({
  autoHideDuration,
}: {
  autoHideDuration: number | null;
}) {
  const notify = useNotify();
  return (
    <button
      type="button"
      onClick={() => notify('Custom duration message', { autoHideDuration })}
    >
      Trigger notification
    </button>
  );
}

function TestNotification({ children }: { children: React.ReactNode }) {
  return (
    <NotificationContextProvider>
      <UndoableMutationsContextProvider>
        {children}
        <Notification />
      </UndoableMutationsContextProvider>
    </NotificationContextProvider>
  );
}

// The toast holding the given message
const toastOf = async (message: string) => {
  const title = await screen.findByText(message);
  const toast = title.closest<HTMLElement>('[data-part="root"]');
  if (toast === null) {
    throw new Error(`No toast for "${message}"`);
  }
  return toast;
};

describe('Notification', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    toaster.remove();
  });

  it('should undo several notifications correctly', async () => {
    render(
      <TestNotification>
        <MutationButton />
      </TestNotification>
    );
    const button = screen.getByText('Trigger mutation');
    fireEvent.click(button);
    const first = await toastOf('mutation 1 triggered');
    fireEvent.click(button);
    const second = await toastOf('mutation 2 triggered');

    fireEvent.click(
      within(first).getByRole('button', { name: 'ra.action.undo' })
    );
    expect(await screen.findByText('mutation 1 undone')).toBeTruthy();

    fireEvent.click(
      within(second).getByRole('button', { name: 'ra.action.undo' })
    );
    expect(await screen.findByText('mutation 2 undone')).toBeTruthy();
  });

  it('should pass autoHideDuration to the toast duration', async () => {
    const create = vi.spyOn(toaster, 'create');
    render(
      <TestNotification>
        <CustomDurationNotifyButton autoHideDuration={10_000} />
      </TestNotification>
    );

    fireEvent.click(screen.getByText('Trigger notification'));

    await waitFor(() => expect(create).toHaveBeenCalled());
    expect(create.mock.calls.at(-1)?.[0].duration).toBe(10_000);
  });

  it('should map null autoHideDuration to a persistent toast', async () => {
    const create = vi.spyOn(toaster, 'create');
    render(
      <TestNotification>
        <CustomDurationNotifyButton autoHideDuration={null} />
      </TestNotification>
    );

    fireEvent.click(screen.getByText('Trigger notification'));

    await waitFor(() => expect(create).toHaveBeenCalled());
    expect(create.mock.calls.at(-1)?.[0].duration).toBe(Infinity);
  });
});
