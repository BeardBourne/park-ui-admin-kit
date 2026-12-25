import {
  type Identifier,
  useCreatePath,
  useLocation,
  useNavigate,
  useNotify,
  useResourceContext,
  useTranslate,
} from 'ra-core';
import { type ReactNode, useState } from 'react';
import { usePageStaysUnder } from './page-stays';
import {
  RecordDialogContext,
  type RecordDialogContextValue,
} from './record-dialog-context';
import { stepsBackToList } from './record-dialog-route';
import {
  createGuardRegistry,
  type Gate,
  leavingLocation,
  UnsavedChangesGate,
} from './unsaved-changes-gate';

/**
 * Pass `open` and `onClose` to drive the dialog yourself; leave both out to let the URL drive it (the resource's
 * `create`, `:id` or `:id/show` sub-path opens it, closing returns to the list: a history back step when a link with
 * `useRecordDialogLinkState()` opened it from the list, otherwise by replacing the dialog's entry).
 */
export type RecordDialogControlProps =
  | { open: boolean; onClose: () => void }
  | { open?: undefined; onClose?: undefined };

/** @package */
export type DialogControl = { open: boolean; onClose: () => void };

/** @package */
export const toControl = (
  props: RecordDialogControlProps
): DialogControl | undefined =>
  props.open === undefined
    ? undefined
    : { open: props.open, onClose: props.onClose };

/** @package */
export const useDialogResource = (resource: string | undefined) =>
  useResourceContext({ resource }) ??
  ((): never => {
    throw new Error(
      'A record dialog needs a resource: pass the resource prop or render it inside a ResourceContext'
    );
  })();

/**
 * Keeps the last target (record id, or `true` for create) after the dialog closes, until the kit reports that the
 * closing animation ended, so the contents stay on screen while they fade out.
 *
 * @package
 */
export const useDialogPresence = <T extends Identifier | true>(
  target: T | undefined
) => {
  const [shown, setShown] = useState(target);
  if (target !== undefined && target !== shown) {
    setShown(target);
  }
  return {
    target: target ?? shown,
    isOpen: target !== undefined,
    onExitComplete: () => setShown(undefined),
  };
};

/** @package */
export const useRecordDialogScope = ({
  control,
  resource,
  isOpen,
  onExitComplete,
}: {
  control: DialogControl | undefined;
  resource: string;
  isOpen: boolean;
  onExitComplete: () => void;
}) => {
  const navigate = useNavigate();
  const listPath = useCreatePath()({ resource, type: 'list' });
  const location = useLocation();
  const [pending, setPending] = useState(false);
  const [registry] = useState(createGuardRegistry);

  usePageStaysUnder(control === undefined && isOpen);

  const steps = stepsBackToList(location);

  // Opened from the list, stepping back makes closing and Back the same move and leaves no extra list entry behind.
  // Otherwise (a deep link, a link from elsewhere) the list replaces the dialog's entry, so Back doesn't reopen it.
  // In route mode the router itself runs ra-core's unsaved-changes check on either navigation.
  const closeNow =
    control === undefined
      ? () =>
          steps === undefined
            ? navigate(listPath, { replace: true })
            : navigate(-steps)
      : control.onClose;

  const close =
    control === undefined
      ? closeNow
      : () =>
          registry.blocks({
            currentLocation: location,
            nextLocation: leavingLocation,
            historyAction: 'PUSH',
          })
            ? setPending(true)
            : control.onClose();

  const gate: Gate | undefined =
    control === undefined
      ? undefined
      : {
          registry,
          pending,
          proceed: () => {
            setPending(false);
            control.onClose();
          },
          reset: () => setPending(false),
        };

  const value: RecordDialogContextValue = {
    isOpen,
    mode: control === undefined ? 'route' : 'controlled',
    close,
    onExitComplete,
  };

  return { closeNow, value, gate };
};

/** @package */
export function RecordDialogScope({
  value,
  gate,
  children,
}: {
  value: RecordDialogContextValue;
  gate: Gate | undefined;
  children: ReactNode;
}) {
  const scoped = (
    <RecordDialogContext.Provider value={value}>
      {children}
    </RecordDialogContext.Provider>
  );
  return gate === undefined ? (
    scoped
  ) : (
    <UnsavedChangesGate gate={gate}>{scoped}</UnsavedChangesGate>
  );
}

/**
 * ra-core's save notification. A custom `onSuccess` replaces the controller's own side effects (notification and
 * redirect), so a dialog that closes itself after saving has to notify on its own.
 *
 * @package
 */
export const useNotifySaved = (
  resource: string,
  event: 'created' | 'updated',
  undoable: boolean
) => {
  const notify = useNotify();
  const translate = useTranslate();
  return () =>
    notify(`resources.${resource}.notifications.${event}`, {
      type: 'info',
      messageArgs: {
        smart_count: 1,
        _: translate(`ra.notification.${event}`, { smart_count: 1 }),
      },
      undoable,
    });
};
