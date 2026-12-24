// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/strict-boolean-expressions, @typescript-eslint/no-unnecessary-condition, @typescript-eslint/no-useless-default-assignment, @typescript-eslint/prefer-nullish-coalescing, @typescript-eslint/no-unnecessary-type-parameters, @typescript-eslint/no-redundant-type-constituents -- ra-core props and contexts are loosely typed (any), so runtime guards are needed */
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- ra-core hooks and contexts are typed any */
import { useRecordDialogLinkState } from '../../core';
import { css, cx } from 'park-ui-admin-kit/css';
import type { TableVariantProps } from 'park-ui-admin-kit/recipes';
import {
  DataTableBase,
  type DataTableBaseProps,
  DataTableRenderContext,
  type RaRecord,
  RecordContextProvider,
  useDataTableCallbacksContext,
  useDataTableConfigContext,
  useDataTableDataContext,
  useDataTableSelectedIdsContext,
  useGetPathForRecordCallback,
  useNavigate,
  useRecordContext,
  useResourceContext,
  useStore,
  useTranslate,
} from 'ra-core';
import { isNil } from 'es-toolkit';
import {
  Children,
  isValidElement,
  type MouseEvent,
  type ReactNode,
} from 'react';
import * as Alert from '../ui/alert';
import * as Checkbox from '../ui/checkbox';
import * as Table from '../ui/table';
import {
  BulkActionsToolbar,
  BulkActionsToolbarChildren,
} from './bulk-actions-toolbar';
import { ColumnsSelector } from './columns-button';
import { DataTableColumn, DataTableNumberColumn } from './data-table-column';

// The table's look (plain, outline, …) is the app's Park UI `table` recipe; this only lets a wide table scroll.
const frame = css({ overflowX: 'auto' });

const selectCell = css({ w: '8' });

const selectAll = css({ mb: '2' });

const clickableRow = css({ cursor: 'pointer' });

// Stock Park UI 1.0's `solid` checkbox nests its control styles one level too deep, so an unchecked box has no border.
const checkboxVariant = 'outline';

const defaultBulkActionButtons = <BulkActionsToolbarChildren />;

function DataTableHead({ children }: { children: ReactNode }) {
  const data = useDataTableDataContext();
  const { hasBulkActions = false } = useDataTableConfigContext();
  const { onSelect } = useDataTableCallbacksContext();
  const selectedIds = useDataTableSelectedIdsContext();
  const translate = useTranslate();
  const selectableIds = Array.isArray(data)
    ? data.map((record) => record.id)
    : [];
  const handleToggleSelectAll = (checked: boolean) => {
    if (!onSelect || !data || !selectedIds) {
      return;
    }
    onSelect(
      checked
        ? [
            ...selectedIds,
            ...data
              .filter((record) => !selectedIds.includes(record.id))
              .map((record) => record.id),
          ]
        : []
    );
  };
  return (
    <Table.Head>
      <Table.Row>
        {hasBulkActions ? (
          <Table.Header className={selectCell}>
            <Checkbox.Root
              aria-label={translate('ra.action.select_all', {
                _: 'Select all',
              })}
              size="sm"
              variant={checkboxVariant}
              onCheckedChange={(details) =>
                handleToggleSelectAll(details.checked === true)
              }
              checked={
                !!selectedIds &&
                selectedIds.length > 0 &&
                selectableIds.length > 0 &&
                selectableIds.every((id) => selectedIds.includes(id))
              }
              className={selectAll}
            >
              <Checkbox.HiddenInput />
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
            </Checkbox.Root>
          </Table.Header>
        ) : null}
        {children}
      </Table.Row>
    </Table.Head>
  );
}

function DataTableRow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { rowClick, handleToggleItem } = useDataTableCallbacksContext();
  const selectedIds = useDataTableSelectedIdsContext();
  const { hasBulkActions = false } = useDataTableConfigContext();
  const translate = useTranslate();

  const record = useRecordContext();
  if (!record) {
    throw new Error('DataTableRow can only be used within a RecordContext');
  }

  const resource = useResourceContext();
  if (!resource) {
    throw new Error('DataTableRow can only be used within a ResourceContext');
  }

  const navigate = useNavigate();
  const getPathForRecord = useGetPathForRecordCallback();
  const dialogLinkState = useRecordDialogLinkState(resource);

  // Ark's checkbox root is a <label>: without preventDefault, the browser re-dispatches the
  // click on the hidden input and the row would toggle twice. The checkbox is controlled.
  const handleToggle = (event: MouseEvent) => {
    event.stopPropagation();
    event.preventDefault();
    handleToggleItem?.(record.id, event);
  };

  const handleClick = async () => {
    const temporaryLink =
      typeof rowClick === 'function'
        ? rowClick(record.id, resource, record)
        : rowClick;
    const link = await temporaryLink;
    const path = await getPathForRecord({ record, resource, link });
    if (path === false || isNil(path)) {
      return;
    }
    navigate(path, { state: { _scrollToTop: true, ...dialogLinkState } });
  };

  return (
    <Table.Row
      key={record.id}
      onClick={handleClick}
      className={cx(rowClick !== false && clickableRow, className)}
    >
      {hasBulkActions ? (
        <Table.Cell className={selectCell} onClick={handleToggle}>
          <Checkbox.Root
            aria-label={translate('ra.action.select_row', {
              _: 'Select this row',
            })}
            size="sm"
            variant={checkboxVariant}
            checked={selectedIds?.includes(record.id) ?? false}
            onClick={handleToggle}
          >
            <Checkbox.HiddenInput />
            <Checkbox.Control>
              <Checkbox.Indicator />
            </Checkbox.Control>
          </Checkbox.Root>
        </Table.Cell>
      ) : null}
      {children}
    </Table.Row>
  );
}

function DataTableBody<RecordType extends RaRecord = RaRecord>({
  children,
  rowClassName,
}: {
  children: ReactNode;
  rowClassName?: (record: RecordType) => string | undefined;
}) {
  const data = useDataTableDataContext();
  return (
    <Table.Body>
      {data?.map((record, rowIndex) => (
        <RecordContextProvider
          value={record}
          key={record.id ?? `row${rowIndex}`}
        >
          <DataTableRow className={rowClassName?.(record)}>
            {children}
          </DataTableRow>
        </RecordContextProvider>
      ))}
    </Table.Body>
  );
}

function DataTableEmpty() {
  const translate = useTranslate();
  return (
    <Alert.Root>
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Description>
          {translate('ra.navigation.no_results', { _: 'No results found' })}
        </Alert.Description>
      </Alert.Content>
    </Alert.Root>
  );
}

/**
 * Reorder children based on columnRanks
 *
 * Note that columnRanks may be shorter than the number of children
 */
const reorderChildren = (children: ReactNode, columnRanks: Array<number>) =>
  Object.values(
    Object.fromEntries(
      Children.toArray(children).map((child, index) => {
        const rank = columnRanks.indexOf(index);
        // if the column is not in columnRanks, keep it at the same index
        return [rank === -1 ? index : rank, child];
      })
    )
  );

/** Highlights rows on hover when they open something. */
function DataTableRoot({
  variant,
  size,
  children,
}: Pick<TableVariantProps, 'variant' | 'size'> & { children: ReactNode }) {
  const { rowClick } = useDataTableCallbacksContext();
  return (
    <Table.Root interactive={rowClick !== false} variant={variant} size={size}>
      {children}
    </Table.Root>
  );
}

export function DataTable<RecordType extends RaRecord = RaRecord>(
  props: DataTableProps<RecordType>
) {
  const {
    children,
    className,
    rowClassName,
    bulkActionButtons = defaultBulkActionButtons,
    bulkActionsToolbar,
    variant,
    size,
    ...rest
  } = props;
  const hasBulkActions = !!bulkActionsToolbar || bulkActionButtons !== false;
  const resourceFromContext = useResourceContext(props);
  const storeKey = props.storeKey || `${resourceFromContext}.datatable`;
  const [columnRanks] = useStore<Array<number>>(`${storeKey}_columnRanks`);
  const columns = columnRanks
    ? reorderChildren(children, columnRanks)
    : children;

  return (
    <DataTableBase<RecordType>
      hasBulkActions={hasBulkActions}
      loading={null}
      empty={<DataTableEmpty />}
      {...rest}
    >
      <div className={cx(frame, className)}>
        <DataTableRoot variant={variant} size={size}>
          <DataTableRenderContext.Provider value="header">
            <DataTableHead>{columns}</DataTableHead>
          </DataTableRenderContext.Provider>
          <DataTableBody<RecordType> rowClassName={rowClassName}>
            {columns}
          </DataTableBody>
        </DataTableRoot>
      </div>
      {bulkActionsToolbar ??
        (bulkActionButtons !== false && (
          <BulkActionsToolbar>
            {isValidElement(bulkActionButtons)
              ? bulkActionButtons
              : defaultBulkActionButtons}
          </BulkActionsToolbar>
        ))}
      <DataTableRenderContext.Provider value="columnsSelector">
        <ColumnsSelector>{children}</ColumnsSelector>
      </DataTableRenderContext.Provider>
    </DataTableBase>
  );
}
DataTable.Col = DataTableColumn;

DataTable.NumberCol = DataTableNumberColumn;

export interface DataTableProps<
  RecordType extends RaRecord = RaRecord,
> extends Partial<DataTableBaseProps<RecordType>> {
  children: ReactNode;
  className?: string;
  rowClassName?: (record: RecordType) => string | undefined;
  bulkActionButtons?: ReactNode;
  bulkActionsToolbar?: ReactNode;
  /** The `table` recipe's variant (`outline`, `plain`, …), as your recipes define them; their default when left out. */
  variant?: TableVariantProps['variant'];
  size?: TableVariantProps['size'];
}

export type {
  DataTableColumnProps,
  DataTableNumberColumnProps,
} from './data-table-column';
