import {
  type Identifier,
  ShowBase,
  type ShowBaseProps,
  useRecordContext,
} from 'ra-core';
import type { ReactNode } from 'react';
import {
  type RecordDialogControlProps,
  RecordDialogScope,
  toControl,
  useDialogPresence,
  useDialogResource,
  useRecordDialogScope,
} from './record-dialog-scope';
import { useRecordDialogRoute } from './record-dialog-route';

export type ShowDialogBaseProps = Omit<
  ShowBaseProps,
  'children' | 'render' | 'id'
> &
  RecordDialogControlProps & {
    /** Controlled mode only: the record to show. Defaults to the record in context (e.g. a list row). */
    id?: Identifier;
    /** The dialog chrome and the record's fields; read the dialog state with `useRecordDialog()`. */
    children: ReactNode;
  };

/** ra-core's `<ShowBase>` in a dialog: renders nothing of its own while closed, and its children while open. */
export function ShowDialogBase(props: ShowDialogBaseProps) {
  const {
    id,
    children,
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
      ? route.kind === 'show'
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

  return presence.target === undefined ? null : (
    <RecordDialogScope value={scope.value} gate={scope.gate}>
      <ShowBase {...rest} resource={resource} id={presence.target}>
        {children}
      </ShowBase>
    </RecordDialogScope>
  );
}
