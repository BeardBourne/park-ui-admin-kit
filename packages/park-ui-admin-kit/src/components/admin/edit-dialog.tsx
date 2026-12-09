import {
  EditDialogBase,
  type EditDialogBaseProps,
} from '../../core';
import { useEditContext } from 'ra-core';
import type { ReactNode } from 'react';
import {
  RecordDialogFrame,
  type RecordDialogViewProps,
} from './record-dialog-frame';

export type EditDialogProps = EditDialogBaseProps & RecordDialogViewProps;

function EditDialogView({
  title,
  children,
  ...rest
}: RecordDialogViewProps & { children: ReactNode }) {
  const { defaultTitle, isPending } = useEditContext();
  return (
    <RecordDialogFrame
      {...rest}
      title={title ?? defaultTitle}
      isPending={isPending}
    >
      {children}
    </RecordDialogFrame>
  );
}

/**
 * `<Edit>` in a dialog. Without `open` / `onClose` it opens on the resource's `:id` sub-path, so a list that renders
 * it shows it on top of itself when a row or `<EditButton>` is clicked (give the `<Resource>` `hasEdit`).
 * Controlled, it edits `id`, or the record in context.
 */
export function EditDialog(props: EditDialogProps) {
  const { title, actions, size, className, children, ...baseProps } = props;
  return (
    <EditDialogBase {...baseProps}>
      <EditDialogView
        title={title}
        actions={actions}
        size={size}
        className={className}
      >
        {children}
      </EditDialogView>
    </EditDialogBase>
  );
}
