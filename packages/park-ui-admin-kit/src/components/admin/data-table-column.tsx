// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT: `DataTableColumn` and
// `DataTableNumberColumn` of its `data-table.tsx`, aligned with react-admin's ra-ui-materialui 5.15.7 `DataTableColumn`
// (MIT): MUI's `align` values and the `column-<source>` class.
/* eslint-disable @typescript-eslint/strict-boolean-expressions, @typescript-eslint/no-unnecessary-condition, @typescript-eslint/no-useless-default-assignment, @typescript-eslint/prefer-nullish-coalescing, @typescript-eslint/no-unnecessary-type-parameters, @typescript-eslint/no-redundant-type-constituents -- ra-core props and contexts are loosely typed (any), so runtime guards are needed */
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- ra-core hooks and contexts are typed any */
import { css, cx } from 'park-ui-admin-kit/css';
import { ArrowDownAZ, ArrowUpZA } from 'lucide-react';
import {
  type ExtractRecordPaths,
  FieldTitle,
  type HintedString,
  type Identifier,
  type RaRecord,
  type SortPayload,
  useDataTableCallbacksContext,
  useDataTableRenderContext,
  useDataTableSortContext,
  useDataTableStoreContext,
  useRecordContext,
  useResourceContext,
  useStore,
  useTranslate,
  useTranslateLabel,
} from 'ra-core';
// compat: lodash-style deep `get` with dotted paths (e.g. `author.name`), as sak uses.
import { get } from 'es-toolkit/compat';
import { createElement, type ElementType, type ReactNode } from 'react';
import { Button } from '../ui/button';
import * as Table from '../ui/table';
import { Tooltip } from '../ui/tooltip';
import { ColumnsSelectorItem } from './columns-button';
import { NumberField } from './number-field';

const cell = css({ py: '1' });

const alignClass = {
  left: css({ textAlign: 'left' }),
  center: css({ textAlign: 'center' }),
  right: css({ textAlign: 'right' }),
} as const;

/** `start` / `end` are the kit's first names for `left` / `right`. */
const physicalAlign = (align: DataTableColumnProps['align']) => {
  switch (align) {
    case undefined:
      return undefined;
    case 'start':
    case 'left':
      return 'left';
    case 'center':
      return 'center';
    case 'end':
    case 'right':
      return 'right';
    default:
      throw new Error(`Unknown align: ${align satisfies never}`);
  }
};

const columnClass = (source: string | undefined) =>
  source === undefined ? undefined : `column-${source}`;

const sortButton = css({ cursor: 'pointer', h: '8', mx: '-3' });

const sortIcon = css({ boxSize: '6', mx: '2' });

const oppositeOrder: Record<SortPayload['order'], SortPayload['order']> = {
  ASC: 'DESC',
  DESC: 'ASC',
};

function DataTableHeadCell<
  RecordType extends RaRecord<Identifier> = RaRecord<Identifier>,
>(props: DataTableColumnProps<RecordType>) {
  const {
    disableSort,
    source,
    label,
    sortByOrder,
    className,
    headerClassName,
    align,
  } = props;

  const sort = useDataTableSortContext();
  const { handleSort } = useDataTableCallbacksContext();
  const resource = useResourceContext();
  const translate = useTranslate();
  const translateLabel = useTranslateLabel();
  const { storeKey, defaultHiddenColumns } = useDataTableStoreContext();
  const [hiddenColumns] = useStore<Array<string>>(
    storeKey,
    defaultHiddenColumns
  );
  if (source && hiddenColumns.includes(source)) {
    return null;
  }

  const nextSortOrder =
    sort && sort.field === source
      ? oppositeOrder[sort.order]
      : (sortByOrder ?? 'ASC');
  // Only a sortable column (one with a source) needs its label as text.
  const fieldLabel =
    source === undefined
      ? undefined
      : translateLabel({
          label: typeof label === 'string' ? label : undefined,
          resource,
          source,
        });
  const sortLabel =
    source === undefined
      ? undefined
      : translate('ra.sort.sort_by', {
          field: fieldLabel,
          field_lower_first:
            typeof fieldLabel === 'string'
              ? fieldLabel.charAt(0).toLowerCase() + fieldLabel.slice(1)
              : undefined,
          order: translate(`ra.sort.${nextSortOrder}`),
          _: translate('ra.action.sort'),
        });
  // An actions column has neither: translating its title would look up an empty key.
  const title =
    label === undefined && source === undefined ? null : (
      <FieldTitle label={label} source={source} resource={resource} />
    );
  const textAlign = physicalAlign(align);
  const isEnd = textAlign === 'right';

  return (
    <Table.Header
      className={cx(
        textAlign && alignClass[textAlign],
        className,
        headerClassName,
        columnClass(source)
      )}
    >
      {handleSort && sort && !disableSort && source ? (
        <Tooltip content={sortLabel}>
          <Button
            variant="plain"
            colorPalette="gray"
            size="sm"
            className={sortButton}
            data-field={source}
            onClick={handleSort}
          >
            {isEnd ? null : title}
            {sort.field === source ? (
              sort.order === 'ASC' ? (
                <ArrowDownAZ className={sortIcon} />
              ) : (
                <ArrowUpZA className={sortIcon} />
              )
            ) : null}
            {isEnd ? title : null}
          </Button>
        </Tooltip>
      ) : (
        title
      )}
    </Table.Header>
  );
}

function DataTableCell<
  RecordType extends RaRecord<Identifier> = RaRecord<Identifier>,
>(props: DataTableColumnProps<RecordType>) {
  const {
    children,
    render,
    field,
    source,
    className,
    cellClassName,
    conditionalClassName,
    align,
  } = props;

  const { storeKey, defaultHiddenColumns } = useDataTableStoreContext();
  const [hiddenColumns] = useStore<Array<string>>(
    storeKey,
    defaultHiddenColumns
  );
  const record = useRecordContext<RecordType>();
  if (source && hiddenColumns.includes(source)) {
    return null;
  }
  const textAlign = physicalAlign(align);
  if (!render && !field && !children && !source) {
    throw new Error(
      'DataTableColumn: Missing at least one of the following props: render, field, children, or source'
    );
  }

  return (
    <Table.Cell
      className={cx(
        cell,
        textAlign && alignClass[textAlign],
        className,
        cellClassName,
        columnClass(source),
        record && conditionalClassName?.(record)
      )}
    >
      {children ??
        (render
          ? record && render(record)
          : field
            ? createElement(field, { source })
            : source
              ? get(record, source)
              : null)}
    </Table.Cell>
  );
}

export function DataTableColumn<
  RecordType extends RaRecord<Identifier> = RaRecord<Identifier>,
>(props: DataTableColumnProps<RecordType>) {
  const renderContext = useDataTableRenderContext();
  switch (renderContext) {
    case 'columnsSelector':
      return <ColumnsSelectorItem {...props} />;
    // sak has no footer cells.
    case 'footer':
      return null;
    case 'header':
      return <DataTableHeadCell {...props} />;
    case 'data':
      return <DataTableCell {...props} />;
    default:
      throw new Error(
        `Unknown render context: ${renderContext satisfies never}`
      );
  }
}

export function DataTableNumberColumn<
  RecordType extends RaRecord<Identifier> = RaRecord<Identifier>,
>(props: DataTableNumberColumnProps<RecordType>) {
  const { source, options, locales, ...rest } = props;
  return (
    <DataTableColumn source={source} {...rest} align="right">
      <NumberField source={source} options={options} locales={locales} />
    </DataTableColumn>
  );
}

export interface DataTableColumnProps<
  RecordType extends RaRecord<Identifier> = RaRecord<Identifier>,
> {
  className?: string;
  cellClassName?: string;
  headerClassName?: string;
  conditionalClassName?: (record: RecordType) => string | false | undefined;
  children?: ReactNode;
  render?: (record: RecordType) => ReactNode;
  field?: ElementType;
  source?: NoInfer<HintedString<ExtractRecordPaths<RecordType>>>;
  label?: ReactNode;
  disableSort?: boolean;
  sortByOrder?: SortPayload['order'];
  /**
   * react-admin's `align`, replacing sak's `headerClassName="text-right"` convention, which relied on Tailwind class
   * names: `right` (or `end`) right-aligns the header and cells and puts the sort icon first.
   */
  align?: 'left' | 'center' | 'right' | 'start' | 'end';
}

export interface DataTableNumberColumnProps<
  RecordType extends RaRecord<Identifier> = RaRecord<Identifier>,
> extends DataTableColumnProps<RecordType> {
  source: NoInfer<HintedString<ExtractRecordPaths<RecordType>>>;
  locales?: string | Array<string>;
  options?: Intl.NumberFormatOptions;
}
