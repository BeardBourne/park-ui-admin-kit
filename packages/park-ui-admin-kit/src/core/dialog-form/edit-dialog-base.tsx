import {
  EditBase,
  type EditBaseProps,
  type Identifier,
  useRecordContext,
} from 'ra-core';
import type { ReactNode } from 'react';
import {
  type RecordDialogControlProps,
  RecordDialogScope,
  toControl,
  useDialogPresence,
  useDialogResource,
  useNotifySaved,
  useRecordDialogScope,
} from './record-dialog-scope';
import { useRecordDialogRoute } from './record-dialog-route';

// Picked rather than omitted: ra-core's edit props carry an `any` index signature that `Omit` would collapse them to.
export type EditDialogBaseProps = Pick<
  EditBaseProps,
  | 'authLoading'
  | 'disableAuthentication'
  | 'error'
  | 'loading'
  | 'mutationMode'
  | 'mutationOptions'
  | 'offline'
  | 'queryOptions'
  | 'redirectOnError'
  | 'resource'
  | 'transform'
> &
  RecordDialogControlProps & {
    /** Controlled mode only: the record to edit. Defaults to the record in context (e.g. a list row). */
    id?: Identifier;
    /**
     * Left out, a successful save closes the dialog (and in route mode returns to the list). Set it to use ra-core's
     * redirect instead: `false` keeps the dialog open, `'show'` in route mode switches to the show dialog.
     */
    redirect?: EditBaseProps['redirect'];
    /** The dialog chrome and the form; read the dialog state with `useRecordDialog()`. */
    children: ReactNode;
  };

/** ra-core's `<EditBase>` in a dialog: renders nothing of its own while closed, and its children while open. */
export function EditDialogBase(props: EditDialogBaseProps) {
  const {
    id,
    children,
    redirect,
    mutationOptions,
    resource: resourceProp,
    open: _open,
    onClose: _onClose,
    ...rest
  } = props;
  const control = toControl(props);
  const resource = useDialogResource(resourceProp);
  const route = useRecordDialogRoute(resource);
  const contextId = useRecordContext()?.id;
  const presence = useDialogPresence(
    control === undefined
      ? route.kind === 'edit'
        ? route.id
        : undefined
      : control.open
        ? (id ?? contextId)
        : undefined
  );
  const scope = useRecordDialogScope({
    control,
    resource,
    isOpen: presence.isOpen,
    onExitComplete: presence.onExitComplete,
  });
  const notifySaved = useNotifySaved(
    resource,
    'updated',
    (rest.mutationMode ?? 'undoable') === 'undoable'
  );
  const closingMutationOptions: EditBaseProps['mutationOptions'] = {
    ...mutationOptions,
    onSuccess: async (...args) => {
      await (mutationOptions?.onSuccess ?? notifySaved)(...args);
      scope.closeNow();
    },
  };

  return presence.target === undefined ? null : (
    <RecordDialogScope value={scope.value} gate={scope.gate}>
      <EditBase
        {...rest}
        resource={resource}
        id={presence.target}
        redirect={redirect ?? false}
        mutationOptions={
          redirect === undefined ? closingMutationOptions : mutationOptions
        }
      >
        {children}
      </EditBase>
    </RecordDialogScope>
  );
}
