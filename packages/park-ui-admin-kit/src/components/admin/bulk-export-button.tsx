// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { Download } from 'lucide-react';
import { omit } from 'es-toolkit';
import {
  type RaRecord,
  useBulkExport,
  type UseBulkExportOptions,
  useGetResourceLabel,
  useResourceContext,
  useResourceTranslation,
} from 'ra-core';
import type { ComponentProps, MouseEvent, ReactNode } from 'react';
import { Button } from '../ui/button';

const defaultIcon = <Download />;

/**
 * Export the selected rows
 *
 * To be used inside the <DataTable bulkActionsButtons> prop.
 *
 * @example // basic usage
 * import { BulkDeleteButton, BulkExportButton, DataTable, List } from 'park-ui-admin-kit';
 *
 * export const PostList = () => (
 *   <List>
 *     <DataTable
 *       bulkActionsButtons={
 *         <>
 *           <BulkExportButton />
 *           <BulkDeleteButton />
 *         </>
 *       }
 *     >
 *       ...
 *     </DataTable>
 *   </List>
 * );
 */
export function BulkExportButton<T extends RaRecord>({
  icon = defaultIcon,
  label: labelProp,
  onClick,
  ...props
}: BulkExportButtonProps<T>) {
  const rest = omit(props, ['resource', 'exporter', 'meta']);
  const bulkExport = useBulkExport(props);
  const resource = useResourceContext(props);
  const getResourceLabel = useGetResourceLabel();
  const label = useResourceTranslation({
    resourceI18nKey:
      resource === undefined
        ? undefined
        : `resources.${resource}.action.export`,
    baseI18nKey: 'ra.action.export',
    options: {
      name: resource === undefined ? undefined : getResourceLabel(resource, 1),
    },
    userText: labelProp,
  });

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    bulkExport();
    onClick?.(event);
  };

  return (
    <Button onClick={handleClick} variant="outline" size="sm" {...rest}>
      {icon}
      {label}
    </Button>
  );
}

export type BulkExportButtonProps<T extends RaRecord> =
  UseBulkExportOptions<T> & { icon?: ReactNode; label?: string } & Omit<
      ComponentProps<typeof Button>,
      'onClick'
    > & { onClick?: (event: MouseEvent<HTMLButtonElement>) => void };
