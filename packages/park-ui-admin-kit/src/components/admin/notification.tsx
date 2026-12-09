// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- ra-core's NotificationOptions has an any index signature */
import {
  CloseNotificationContext,
  type NotificationPayload,
  useNotificationContext,
  useTakeUndoableMutation,
  useTranslate,
} from 'ra-core';
import { once } from 'es-toolkit';
import { isValidElement, type ReactNode, useEffect } from 'react';
import { toaster, Toaster } from '../ui/toast';

// One shared reference so add/remove pair up while several undoable toasts are pending.
const preventUnload = (event: BeforeUnloadEvent) => event.preventDefault();

type Translate = ReturnType<typeof useTranslate>;

const resolveMessage = (
  message: NotificationPayload['message'],
  translate: Translate,
  messageArgs: unknown
): ReactNode =>
  typeof message === 'string'
    ? translate(message, messageArgs)
    : isValidElement(message)
      ? message
      : undefined;

export function Notification() {
  const translate = useTranslate();
  const { notifications, takeNotification } = useNotificationContext();
  const takeMutation = useTakeUndoableMutation();

  useEffect(() => {
    const notification =
      notifications.length > 0 ? takeNotification() : undefined;
    if (!notification) {
      return;
    }
    const { message, type, notificationOptions } = notification;
    const { messageArgs, undoable, autoHideDuration } =
      notificationOptions ?? {};

    if (undoable) {
      window.addEventListener('beforeunload', preventUnload);
    }

    // Taken now, as sak does: a `takeMutation` called later, from the toast, is the one of this render and would hand
    // out the first mutation again once several undoable toasts are pending.
    const mutation = undoable ? takeMutation() : undefined;
    // Undo dismisses the toast, which reports `dismissing` too: the mutation must run only once.
    const settle = once((isUndo: boolean) => {
      mutation?.({ isUndo });
      window.removeEventListener('beforeunload', preventUnload);
    });

    // Ark's toaster flushes its store synchronously; called inside this effect, React warns about `flushSync`.
    queueMicrotask(() =>
      toaster.create({
        type,
        title: resolveMessage(message, translate, messageArgs),
        duration: autoHideDuration === null ? Infinity : autoHideDuration,
        closable: true,
        action: undoable
          ? { label: translate('ra.action.undo'), onClick: () => settle(true) }
          : undefined,
        onStatusChange: ({ status }) => {
          if (undoable && status === 'dismissing') {
            settle(false);
          }
        },
      })
    );
  }, [notifications, takeMutation, takeNotification, translate]);

  return (
    <CloseNotificationContext.Provider value={() => toaster.dismiss()}>
      <Toaster />
    </CloseNotificationContext.Provider>
  );
}
