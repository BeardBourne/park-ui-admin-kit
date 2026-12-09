import { CreateBase, type CreateBaseProps } from 'ra-core';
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

export type CreateDialogBaseProps = Omit<
  CreateBaseProps,
  'children' | 'render'
> &
  RecordDialogControlProps & {
    /**
     * Left out, a successful save closes the dialog (and in route mode returns to the list). Set it to use ra-core's
     * redirect instead: `false` keeps the dialog open, `'edit'` in route mode switches to the new record's edit dialog.
     */
    redirect?: CreateBaseProps['redirect'];
    /** The dialog chrome and the form; read the dialog state with `useRecordDialog()`. */
    children: ReactNode;
  };

/** ra-core's `<CreateBase>` in a dialog: renders nothing of its own while closed, and its children while open. */
export function CreateDialogBase(props: CreateDialogBaseProps) {
  const {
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
  const presence = useDialogPresence(
    (control === undefined ? route.kind === 'create' : control.open)
      ? true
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
    'created',
    rest.mutationMode === 'undoable'
  );
  const closingMutationOptions: CreateBaseProps['mutationOptions'] = {
    ...mutationOptions,
    onSuccess: async (...args) => {
      await (mutationOptions?.onSuccess ?? notifySaved)(...args);
      scope.closeNow();
    },
  };

  return presence.target === undefined ? null : (
    <RecordDialogScope value={scope.value} gate={scope.gate}>
      <CreateBase
        {...rest}
        resource={resource}
        redirect={redirect ?? false}
        mutationOptions={
          redirect === undefined ? closingMutationOptions : mutationOptions
        }
      >
        {children}
      </CreateBase>
    </RecordDialogScope>
  );
}
