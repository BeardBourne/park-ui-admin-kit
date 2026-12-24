// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css } from 'park-ui-admin-kit/css';
import { X } from 'lucide-react';
import { Translate, useListContext, useTranslate } from 'ra-core';
import type { MouseEvent, ReactNode } from 'react';
import { IconButton } from '../ui/button';
import * as Card from '../ui/card';
import { BulkDeleteButton } from './bulk-delete-button';
import { BulkExportButton } from './bulk-export-button';
import { SelectAllButton } from './select-all-button';

const toolbar = css({
  alignItems: 'center',
  bottom: '2',
  display: 'flex',
  flexDirection: 'row',
  gap: '6',
  left: '0',
  mx: 'auto',
  px: '4',
  py: '2',
  position: 'fixed',
  right: '0',
  width: 'fit-content',
  zIndex: 'sticky',
});
const count = css({ alignItems: 'center', display: 'flex', gap: '2' });
const countText = css({ color: 'fg.muted', fontSize: 'sm' });

export function BulkActionsToolbarChildren() {
  return (
    <>
      <SelectAllButton />
      <BulkExportButton />
      <BulkDeleteButton />
    </>
  );
}

export function BulkActionsToolbar({
  children = <BulkActionsToolbarChildren />,
}: {
  children?: ReactNode;
}) {
  const { selectedIds, onUnselectItems } = useListContext();
  const translate = useTranslate();
  if (selectedIds.length === 0) {
    return null;
  }
  const handleUnselectAll = (e: MouseEvent) => {
    e.stopPropagation();
    onUnselectItems();
  };
  return (
    <Card.Root variant="elevated" className={toolbar}>
      <div className={count}>
        <IconButton
          variant="plain"
          colorPalette="gray"
          aria-label={translate('ra.action.unselect', { _: 'Unselect' })}
          onClick={handleUnselectAll}
        >
          <X />
        </IconButton>
        <span className={countText}>
          <Translate
            i18nKey="ra.action.bulk_actions"
            options={{ smart_count: selectedIds.length }}
          >
            {selectedIds.length} rows selected
          </Translate>
        </span>
      </div>
      {children}
    </Card.Root>
  );
}
