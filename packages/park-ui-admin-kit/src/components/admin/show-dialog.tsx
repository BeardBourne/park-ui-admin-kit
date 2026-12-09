import {
  ShowDialogBase,
  type ShowDialogBaseProps,
} from '../../core';
import { useResourceDefinition, useShowContext } from 'ra-core';
import type { ReactNode } from 'react';
import { EditButton } from './edit-button';
import {
  RecordDialogFrame,
  type RecordDialogViewProps,
} from './record-dialog-frame';

export type ShowDialogProps = ShowDialogBaseProps & RecordDialogViewProps;

function ShowDialogView({
  title,
  actions,
  children,
  ...rest
}: RecordDialogViewProps & { children: ReactNode }) {
  const { defaultTitle, isPending, resource } = useShowContext();
  const { hasEdit } = useResourceDefinition({ resource });
  return (
    <RecordDialogFrame
      {...rest}
      title={title ?? defaultTitle}
      actions={actions ?? (hasEdit ? <EditButton /> : null)}
      isPending={isPending}
    >
      {children}
    </RecordDialogFrame>
  );
}

/**
 * `<Show>` in a dialog. Without `open` / `onClose` it opens on the resource's `:id/show` sub-path, so a list that
 * renders it shows it on top of itself when a row or `<ShowButton>` is clicked (give the `<Resource>` `hasShow`).
 * Controlled, it shows `id`, or the record in context. The header offers `<EditButton>` when the resource has edit.
 */
export function ShowDialog(props: ShowDialogProps) {
  const { title, actions, size, className, children, ...baseProps } = props;
  return (
    <ShowDialogBase {...baseProps}>
      <ShowDialogView
        title={title}
        actions={actions}
        size={size}
        className={className}
      >
        {children}
      </ShowDialogView>
    </ShowDialogBase>
  );
}
