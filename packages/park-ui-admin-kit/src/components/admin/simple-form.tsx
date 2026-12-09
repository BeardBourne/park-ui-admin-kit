// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import {
  type ConfirmSave,
  type RecordChange,
  useConfirmSave,
} from '../../core';
import { css, cx } from 'park-ui-admin-kit/css';
import {
  Form,
  type FormProps,
  setSubmissionErrors,
  useResourceContext,
} from 'ra-core';
import { Children, type HTMLAttributes, type ReactNode } from 'react';
import { type FieldValues, useFormContext } from 'react-hook-form';
import { CancelButton } from './cancel-button';
import { Confirm } from './confirm';
import { SaveButton } from './form';
import { RecordChangeList } from './record-changes';

const formStyle = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
  maxW: 'lg',
  width: 'full',
});

const toolbarStyle = css({
  background: 'linear-gradient(to bottom, transparent, {colors.canvas} 10%)',
  bottom: '0',
  pb: '4',
  pt: '4',
  position: 'sticky',
});

const toolbarButtons = css({
  display: 'flex',
  flexDirection: 'row',
  gap: '2',
  justifyContent: 'flex-end',
});

export function FormToolbar({
  children,
  className,
  ...rest
}: FormToolbarProps) {
  return (
    <div {...rest} className={cx(toolbarStyle, className)} role="toolbar">
      {Children.count(children) === 0 ? (
        <div className={toolbarButtons}>
          <CancelButton />
          <SaveButton />
        </div>
      ) : (
        children
      )}
    </div>
  );
}

const defaultFormToolbar = <FormToolbar />;

/** Asks before saving: the form's values, validated, wait in a `Confirm` until the user confirms or cancels. */
export type ConfirmSaveOptions = {
  /** A translation key or text, or an element. */
  title: ReactNode;
  /**
   * What will be saved, from the form's values (as the server will get them) and what saving them changes, or a fixed
   * text or element. By default the changes, field by field: on edit only the fields that differ from the record, on
   * create every value.
   */
  content?:
    | ReactNode
    | ((values: FieldValues, changes: Array<RecordChange>) => ReactNode);
  /** The confirm button's label; `ra.action.confirm` by default. */
  confirm?: string;
};

function ConfirmSaveDialog({
  options: { title, content, confirm },
  confirmSave,
}: {
  options: ConfirmSaveOptions;
  confirmSave: ConfirmSave;
}) {
  const { setError } = useFormContext();
  const resource = useResourceContext();
  const { pending, changes } = confirmSave;
  return (
    <Confirm
      isOpen={pending !== undefined}
      loading={confirmSave.saving}
      title={title}
      content={
        pending === undefined ||
        changes === undefined ? null : typeof content === 'function' ? (
          content(pending, changes)
        ) : content === undefined ? (
          <RecordChangeList changes={changes} resource={resource} />
        ) : (
          content
        )
      }
      confirm={confirm}
      onClose={confirmSave.cancel}
      onConfirm={() => {
        confirmSave
          .confirm()
          .then((errors) =>
            errors === undefined || errors === null
              ? undefined
              : setSubmissionErrors(errors, setError)
          )
          .catch(() => undefined);
      }}
    />
  );
}

export function SimpleForm({
  children,
  className,
  toolbar = defaultFormToolbar,
  confirmSave: confirmOptions,
  ...rest
}: SimpleFormProps) {
  const confirmSave = useConfirmSave({ record: rest.record });
  return (
    <Form
      className={cx(formStyle, className)}
      {...(confirmOptions === undefined
        ? {}
        : { onSubmit: confirmSave.request })}
      {...rest}
    >
      {children}
      {toolbar}
      {confirmOptions === undefined ? null : (
        <ConfirmSaveDialog options={confirmOptions} confirmSave={confirmSave} />
      )}
    </Form>
  );
}

export type SimpleFormProps = {
  children: ReactNode;
  className?: string;
  toolbar?: ReactNode;
  /** Ask before saving. The form's own `onSubmit`, if given, replaces this. */
  confirmSave?: ConfirmSaveOptions;
} & FormProps;

export interface FormToolbarProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
}
