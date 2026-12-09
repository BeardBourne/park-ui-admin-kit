// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import {
  type RaRecord,
  Translate,
  type UseGetListOptions,
  useListContext,
} from 'ra-core';
import { type MouseEvent, useState } from 'react';
import { Button, type ButtonProps } from '../ui/button';

/**
 * A button that selects all records (up to a limit) for the current list.
 *
 * Uses ListContext.getData when available to select across all pages, falling back to onSelectAll otherwise.
 *
 * To be used inside the <DataTable bulkActionsButtons> prop or in BulkActionsToolbar.
 */
export function SelectAllButton<RecordType extends RaRecord = RaRecord>({
  label = 'ra.action.select_all',
  limit,
  queryOptions,
  onClick,
  ...props
}: SelectAllButtonProps<RecordType>) {
  const [isSelected, setIsSelected] = useState(false);
  const { getData, onSelect, onSelectAll } = useListContext<RecordType>();

  const handleClick = async (event: MouseEvent<HTMLButtonElement>) => {
    if (getData) {
      const records = await getData({
        maxResults: limit,
        meta: queryOptions?.meta,
      });
      onSelect(records.map((record) => record.id));
    } else {
      onSelectAll({ limit, queryOptions });
    }
    onClick?.(event);
    setIsSelected(true);
  };

  if (isSelected) {
    return null;
  }
  return (
    <Button variant="outline" onClick={handleClick} {...props}>
      <Translate i18nKey={label}>{label}</Translate>
    </Button>
  );
}

export type SelectAllButtonProps<RecordType extends RaRecord = RaRecord> = {
  label?: string;
  limit?: number;
  queryOptions?: UseGetListOptions<RecordType>;
} & Omit<ButtonProps, 'children'>;
