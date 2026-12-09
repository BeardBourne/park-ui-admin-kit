import {
  CreateDialogBase,
  type CreateDialogBaseProps,
} from '../../core';
import { useCreateContext } from 'ra-core';
import type { ReactNode } from 'react';
import {
  RecordDialogFrame,
  type RecordDialogViewProps,
} from './record-dialog-frame';

export type CreateDialogProps = CreateDialogBaseProps & RecordDialogViewProps;

function CreateDialogView({
  title,
  children,
  ...rest
}: RecordDialogViewProps & { children: ReactNode }) {
  const { defaultTitle } = useCreateContext();
  return (
    <RecordDialogFrame
      {...rest}
      title={title ?? defaultTitle}
      isPending={false}
    >
      {children}
    </RecordDialogFrame>
  );
}

/**
 * `<Create>` in a dialog. Without `open` / `onClose` it opens on the resource's `create` sub-path, so a list that
 * renders it shows it on top of itself when `<CreateButton>` is clicked.
 *
 * @example
 * <List>
 *   <DataTable>…</DataTable>
 *   <CreateDialog>
 *     <SimpleForm>…</SimpleForm>
 *   </CreateDialog>
 * </List>
 */
export function CreateDialog(props: CreateDialogProps) {
  const { title, actions, size, className, children, ...baseProps } = props;
  return (
    <CreateDialogBase {...baseProps}>
      <CreateDialogView
        title={title}
        actions={actions}
        size={size}
        className={className}
      >
        {children}
      </CreateDialogView>
    </CreateDialogBase>
  );
}
