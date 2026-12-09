// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { cx } from 'park-ui-admin-kit/css';
import { Trash } from 'lucide-react';
import {
  type RaRecord,
  useBulkDeleteController,
  type UseBulkDeleteControllerParams,
  useGetResourceLabel,
  useResourceContext,
  useResourceTranslation,
} from 'ra-core';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Button } from '../ui/button';

const defaultIcon = <Trash />;

export function BulkDeleteButton<
  RecordType extends RaRecord = RaRecord,
  MutationOptionsError = unknown,
>({
  icon = defaultIcon,
  label,
  className,
  ...props
}: BulkDeleteButtonProps<RecordType, MutationOptionsError>) {
  const { handleDelete, isPending } = useBulkDeleteController(props);
  const resource = useResourceContext(props);
  const getResourceLabel = useGetResourceLabel();
  const translatedLabel = useResourceTranslation({
    resourceI18nKey:
      resource === undefined
        ? undefined
        : `resources.${resource}.action.delete`,
    baseI18nKey: 'ra.action.delete',
    options: {
      name: resource === undefined ? undefined : getResourceLabel(resource, 1),
    },
    userText: label,
  });

  return (
    <Button
      variant="solid"
      colorPalette="red"
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      size="sm"
      className={cx(className)}
    >
      {icon}
      {translatedLabel}
    </Button>
  );
}

export type BulkDeleteButtonProps<
  RecordType extends RaRecord = RaRecord,
  MutationOptionsError = unknown,
> = { label?: string; icon?: ReactNode } & Omit<
  ComponentPropsWithoutRef<'button'>,
  'color'
> &
  UseBulkDeleteControllerParams<RecordType, MutationOptionsError>;
