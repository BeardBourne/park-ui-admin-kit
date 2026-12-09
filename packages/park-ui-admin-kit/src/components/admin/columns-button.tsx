// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { Portal } from '@ark-ui/react/portal';
import { css, cx } from 'park-ui-admin-kit/css';
import { Columns, Search, X } from 'lucide-react';
import {
  DataTableColumnFilterContext,
  DataTableColumnRankContext,
  useDataTableColumnFilterContext,
  useDataTableColumnRankContext,
  useDataTableStoreContext,
  useResourceContext,
  useStore,
  useTranslate,
  useTranslateLabel,
} from 'ra-core';
import { Children, type ReactNode, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useIsMobile } from '../../hooks/use-mobile';
import { Button, type ButtonProps, IconButton } from '../ui/button';
import { Input } from '../ui/input';
import * as Popover from '../ui/popover';
import { Tooltip } from '../ui/tooltip';
import { FieldToggle } from './field-toggle';

const wrapper = css({ display: 'inline-flex' });

const content = css({ minW: '200px', p: '0', w: '72' });

const selectorClass = css({ p: '2' });

const searchBox = css({ p: '1', position: 'relative' });

const searchField = css({ pe: '16' });

const centeredY = css({
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
});

const searchIcon = css({
  boxSize: '4',
  color: 'fg.muted',
  pointerEvents: 'none',
  right: '3',
});

const clearButton = css({ borderRadius: 'full', right: '8' });

const list = css({ maxH: '50vh', overflow: 'auto', p: '1' });

const footer = css({ py: '1', textAlign: 'center' });

const selectorElementId = (storeKey: string) => `${storeKey}-columnsSelector`;

/**
 * Renders a button that lets users show / hide columns in a DataTable.
 *
 * The DataTable portals its column list (ColumnsSelector) into this button's popover.
 */
export function ColumnsButton(props: ColumnsButtonProps) {
  const {
    className,
    storeKey: storeKeyProp,
    resource: _resource,
    ...rest
  } = props;
  const resource = useResourceContext(props);
  const storeKey = storeKeyProp ?? `${resource}.datatable`;
  const isMobile = useIsMobile();
  const translate = useTranslate();
  const title = translate('ra.action.select_columns', { _: 'Columns' });

  return (
    <span className={cx(wrapper, className)}>
      <Popover.Root positioning={{ placement: 'bottom-start' }}>
        {isMobile ? (
          <Tooltip content={title}>
            <Popover.Trigger asChild>
              <IconButton
                variant="plain"
                colorPalette="gray"
                aria-label={title}
                {...rest}
              >
                <Columns />
              </IconButton>
            </Popover.Trigger>
          </Tooltip>
        ) : (
          <Popover.Trigger asChild>
            <Button variant="outline" {...rest}>
              <Columns />
              {title}
            </Button>
          </Popover.Trigger>
        )}
        <Portal>
          <Popover.Positioner>
            <Popover.Content className={content}>
              <div id={selectorElementId(storeKey)} className={selectorClass} />
            </Popover.Content>
          </Popover.Positioner>
        </Portal>
      </Popover.Root>
    </span>
  );
}

export interface ColumnsButtonProps extends ButtonProps {
  resource?: string;
  storeKey?: string;
}

/** The element with `id`, tracked as it mounts and unmounts. */
const useElementById = (id: string) => {
  const [element, setElement] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const resolveElement = () => setElement(document.getElementById(id));
    resolveElement();
    const observer = new MutationObserver(resolveElement);
    // The popover portals its content into <body>, so its direct children are enough to see it open and close.
    // Watching the whole subtree would run this on every DOM change of the list.
    observer.observe(document.body, { childList: true });
    return () => observer.disconnect();
  }, [id]);
  return element;
};

/** `ranks`, extended with the identity ranks of the columns it does not list yet. */
const padRanks = (ranks: Array<number>, length: number) => [
  ...ranks,
  ...Array.from(
    { length: Math.max(0, length - ranks.length) },
    (_, i) => ranks.length + i
  ),
];

/** Moves the column `from` to where `to` stands, shifting the ones in between. */
const moveRank = (ranks: Array<number>, from: number, to: number) => {
  const fromPosition = ranks.indexOf(from);
  const toPosition = ranks.indexOf(to);
  if (fromPosition === -1 || toPosition === -1) {
    return undefined;
  }
  const withoutFrom = ranks.filter((_, position) => position !== fromPosition);
  return [
    ...withoutFrom.slice(0, toPosition),
    from,
    ...withoutFrom.slice(toPosition),
  ];
};

/** Accent-insensitive, case-insensitive. */
const normalizeLabel = (label: string) =>
  label
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

const fieldLabelMatchesFilter = (fieldLabel: string, columnFilter: string) =>
  columnFilter === '' ||
  normalizeLabel(fieldLabel).includes(normalizeLabel(columnFilter));

/** Renders DataTable.Col elements in the ColumnsButton selector, through a React portal. */
export function ColumnsSelector({ children }: ColumnsSelectorProps) {
  const translate = useTranslate();
  const { storeKey, defaultHiddenColumns } = useDataTableStoreContext();
  const [columnRanks, setColumnRanks] = useStore<Array<number> | undefined>(
    `${storeKey}_columnRanks`
  );
  const [, setHiddenColumns] = useStore<Array<string>>(
    storeKey,
    defaultHiddenColumns
  );
  const container = useElementById(selectorElementId(storeKey));
  const [columnFilter, setColumnFilter] = useState('');

  if (container === null) {
    return null;
  }

  const childrenArray = Children.toArray(children);
  const paddedColumnRanks = padRanks(columnRanks ?? [], childrenArray.length);

  return createPortal(
    <div>
      {childrenArray.length > 5 && (
        <div className={searchBox}>
          <Input
            size="sm"
            value={columnFilter}
            onChange={(event) => setColumnFilter(event.target.value)}
            placeholder={translate('ra.action.search_columns', {
              _: 'Search columns',
            })}
            className={searchField}
          />
          <Search className={cx(centeredY, searchIcon)} />
          {columnFilter !== '' && (
            <IconButton
              variant="plain"
              colorPalette="gray"
              size="2xs"
              className={cx(centeredY, clearButton)}
              onClick={() => setColumnFilter('')}
              aria-label={translate('ra.action.clear_input_value')}
            >
              <X />
            </IconButton>
          )}
        </div>
      )}
      <ul className={list}>
        {paddedColumnRanks.map((position) => (
          <DataTableColumnRankContext.Provider value={position} key={position}>
            <DataTableColumnFilterContext.Provider value={columnFilter}>
              {childrenArray[position]}
            </DataTableColumnFilterContext.Provider>
          </DataTableColumnRankContext.Provider>
        ))}
      </ul>
      <div className={footer}>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setColumnRanks(undefined);
            setHiddenColumns(defaultHiddenColumns);
          }}
        >
          {translate('ra.action.reset')}
        </Button>
      </div>
    </div>,
    container
  );
}

interface ColumnsSelectorProps {
  children?: ReactNode;
}

/** One DataTable column in the ColumnsSelector: a visibility switch, draggable to reorder. */
export function ColumnsSelectorItem({
  source,
  label,
}: ColumnsSelectorItemProps) {
  const resource = useResourceContext();
  const { storeKey, defaultHiddenColumns } = useDataTableStoreContext();
  const [hiddenColumns, setHiddenColumns] = useStore<Array<string>>(
    storeKey,
    defaultHiddenColumns
  );
  const columnRank = useDataTableColumnRankContext();
  const [columnRanks, setColumnRanks] = useStore<Array<number> | undefined>(
    `${storeKey}_columnRanks`
  );
  const columnFilter = useDataTableColumnFilterContext() ?? '';
  const translateLabel = useTranslateLabel();
  if (source === undefined) {
    return null;
  }
  const translatedLabel = translateLabel({
    label: typeof label === 'string' ? label : undefined,
    resource,
    source,
  });
  const fieldLabel = typeof translatedLabel === 'string' ? translatedLabel : '';
  const isColumnHidden = hiddenColumns.includes(source);

  const handleMove = (
    dragIndex: number | string,
    dropIndex: number | string | null
  ) => {
    if (dropIndex === null) {
      return;
    }
    const from = Number(dragIndex);
    const to = Number(dropIndex);
    const ranks = padRanks(
      columnRanks ?? [],
      Math.max(columnRanks?.length ?? 0, Math.max(from, to) + 1)
    );
    const newRanks = moveRank(ranks, from, to);
    if (newRanks !== undefined) {
      setColumnRanks(newRanks);
    }
  };

  return fieldLabelMatchesFilter(fieldLabel, columnFilter) ? (
    <FieldToggle
      source={source}
      label={fieldLabel}
      index={String(columnRank)}
      selected={!isColumnHidden}
      onToggle={() =>
        setHiddenColumns(
          isColumnHidden
            ? hiddenColumns.filter((column) => column !== source)
            : [...hiddenColumns, source]
        )
      }
      onMove={handleMove}
    />
  ) : null;
}

export interface ColumnsSelectorItemProps {
  source?: string;
  label?: ReactNode;
}
