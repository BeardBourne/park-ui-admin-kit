// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { Trash } from 'lucide-react';
import {
  type MutationMode,
  type RedirectionSideEffect,
  type UseDeleteOptions,
  useCanAccess,
  useDeleteController,
  useGetRecordRepresentation,
  useGetResourceLabel,
  useRecordContext,
  useResourceContext,
  useResourceTranslation,
} from 'ra-core';
import {
  isValidElement,
  type ReactEventHandler,
  type ReactNode,
  useState,
} from 'react';
import { Button, type ButtonProps } from '../ui/button';
import { Confirm } from './confirm';

export type DeleteButtonProps = {
  label?: string;
  size?: ButtonProps['size'];
  onClick?: ReactEventHandler<HTMLButtonElement>;
  mutationOptions?: UseDeleteOptions;
  redirect?: RedirectionSideEffect;
  resource?: string;
  successMessage?: string;
  className?: string;
  variant?: ButtonProps['variant'];
  /** `undoable` (default) deletes at once with an Undo toast; otherwise a `Confirm` asks first, as react-admin's does. */
  mutationMode?: MutationMode;
  /** The confirmation's title and text: react-admin's `ra.message.delete_title` / `delete_content` by default. */
  confirmTitle?: ReactNode;
  confirmContent?: ReactNode;
};

/**
 * Deletes the record. Undoable by default (the mutation is only sent once the Undo toast expires), as sak does; with
 * another `mutationMode`, after a confirmation.
 */
export function DeleteButton(props: DeleteButtonProps) {
  const {
    label: labelProp,
    onClick,
    size,
    mutationOptions,
    redirect = 'list',
    successMessage,
    variant = 'outline',
    className,
    mutationMode = 'undoable',
    confirmTitle = 'ra.message.delete_title',
    confirmContent = 'ra.message.delete_content',
  } = props;
  const [isConfirming, setIsConfirming] = useState(false);
  const record = useRecordContext(props);
  const resource = useResourceContext(props);
  const { canAccess } = useCanAccess({ action: 'delete', resource, record });

  const { isPending, handleDelete: deleteRecord } = useDeleteController({
    record,
    resource,
    redirect,
    successMessage,
    mutationMode,
    mutationOptions: {
      ...mutationOptions,
      onSettled: (...args) => {
        setIsConfirming(false);
        return mutationOptions?.onSettled?.(...args);
      },
    },
  });
  const handleDelete: ReactEventHandler<HTMLButtonElement> = (event) => {
    event.stopPropagation();
    if (mutationMode === 'undoable') {
      deleteRecord();
    } else {
      setIsConfirming(true);
    }
    onClick?.(event);
  };
  const getRecordRepresentation = useGetRecordRepresentation(resource);
  const getResourceLabel = useGetResourceLabel();
  const representation = getRecordRepresentation(record);
  const name =
    resource === undefined ? undefined : getResourceLabel(resource, 1);
  // We don't support React elements for this
  const recordRepresentation = isValidElement(representation)
    ? `#${record?.id}`
    : representation;
  const label = useResourceTranslation({
    resourceI18nKey: `resources.${resource}.action.delete`,
    baseI18nKey: 'ra.action.delete',
    options: { name, recordRepresentation },
    userText: labelProp,
  });

  return canAccess === true ? (
    <>
      <Button
        variant={variant}
        colorPalette="red"
        type="button"
        onClick={handleDelete}
        disabled={isPending}
        aria-label={typeof label === 'string' ? label : undefined}
        size={size}
        className={className}
      >
        <Trash />
        {label}
      </Button>
      {mutationMode === 'undoable' ? null : (
        <Confirm
          isOpen={isConfirming}
          loading={isPending}
          title={confirmTitle}
          content={confirmContent}
          titleTranslateOptions={{ name, recordRepresentation, id: record?.id }}
          contentTranslateOptions={{
            name,
            recordRepresentation,
            id: record?.id,
          }}
          confirmColor="warning"
          onConfirm={() => deleteRecord()}
          onClose={() => setIsConfirming(false)}
        />
      )}
    </>
  ) : null;
}
