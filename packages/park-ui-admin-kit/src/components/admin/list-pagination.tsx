// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { createListCollection } from '@ark-ui/react/collection';
import { Portal } from '@ark-ui/react/portal';
import { css, cx } from 'park-ui-admin-kit/css';
import { isNil } from 'es-toolkit';
import { ChevronLeftIcon, ChevronRightIcon, EllipsisIcon } from 'lucide-react';
import {
  ListContext,
  Translate,
  useListPaginationContext,
  useTranslate,
} from 'ra-core';
import { useContext, useId } from 'react';
import { IconButton } from '../ui/button';
import * as Pagination from '../ui/pagination';
import * as Select from '../ui/select';

// On a phone the way to many pages takes a line of its own.
const wrapper = css({
  alignItems: 'center',
  columnGap: '4',
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
  rowGap: '2',
});
const perPage = css({
  alignItems: 'center',
  display: 'flex',
  gap: '2',
  hideBelow: 'md',
});
const perPageLabel = css({ fontWeight: 'medium', fontSize: 'sm' });
const perPageSelect = css({ width: '20' });
const range = css({ color: 'fg.muted', fontSize: 'sm' });
const pager = css({ alignItems: 'center', display: 'flex', gap: '1' });

const isUnknown = (total: number | undefined): total is undefined =>
  isNil(total) || total === -1;

// Without a known total (partial pagination), Ark's pager is told about one more page while there is a next one.
const itemCount = (
  total: number | undefined,
  page: number,
  pageSize: number,
  hasNextPage: boolean | undefined
) => (isUnknown(total) ? page * pageSize + (hasNextPage ? 1 : 0) : total);

/** Which rows the page shows; nothing while that is not known, as when the list is loading, or when there are none. */
function PageRange() {
  const translate = useTranslate();
  const {
    hasNextPage,
    page,
    perPage: pageSize,
    total,
  } = useListPaginationContext();
  const rows = useContext(ListContext)?.data?.length;
  const before = (page - 1) * pageSize;
  // Without a known total, the last page tells how many rows there are.
  const lastPage =
    hasNextPage === false && rows !== undefined ? before + rows : undefined;
  const count = isUnknown(total) ? lastPage : total;
  if (count === undefined) {
    return hasNextPage
      ? translate('ra.navigation.partial_page_range_info', {
          offsetBegin: before + 1,
          offsetEnd: before + pageSize,
          _: '%{offsetBegin}-%{offsetEnd} of more than %{offsetEnd}',
        })
      : null;
  }
  return count === 0
    ? null
    : translate('ra.navigation.page_range_info', {
        offsetBegin: before + 1,
        offsetEnd: Math.min(before + pageSize, count),
        total: count,
        _: '%{offsetBegin}-%{offsetEnd} of %{total}',
      });
}

// The pages left out: as large as the pages beside it, and nothing to press.
const ellipsis = (
  <IconButton
    as="span"
    className={css({ pointerEvents: 'none' })}
    colorPalette="gray"
    size="sm"
    variant="plain"
  >
    <EllipsisIcon />
  </IconButton>
);

// `disabled`, which Ark sets at the first and last page, would take the keyboard's focus off the button that led there.
const endOfPages = (isEnd: boolean) => ({
  disabled: false,
  'aria-disabled': isEnd || undefined,
});

/** The rows per page, which rows these are, and the way to the other pages when there are any. */
export function ListPagination({
  rowsPerPageOptions = [5, 10, 25, 50],
  className,
}: {
  rowsPerPageOptions?: Array<number>;
  className?: string;
}) {
  const translate = useTranslate();
  const perPageId = useId();
  const {
    hasNextPage,
    page,
    perPage: currentPerPage,
    setPerPage,
    total,
    setPage,
  } = useListPaginationContext();

  const count = itemCount(total, page, currentPerPage, hasNextPage);
  const perPageOptions = createListCollection({
    items: rowsPerPageOptions.map((pageSize) => `${pageSize}`),
  });

  return (
    <div className={cx(wrapper, className)}>
      <div className={perPage}>
        <p className={perPageLabel} id={perPageId}>
          <Translate i18nKey="ra.navigation.page_rows_per_page">
            Rows per page
          </Translate>
        </p>
        <Select.Root
          className={perPageSelect}
          size="sm"
          collection={perPageOptions}
          value={[`${currentPerPage}`]}
          onValueChange={(details) => setPerPage(Number(details.value[0]))}
          positioning={{ placement: 'top' }}
        >
          <Select.Control>
            <Select.Trigger aria-labelledby={perPageId}>
              <Select.ValueText />
              <Select.IndicatorGroup>
                <Select.Indicator />
              </Select.IndicatorGroup>
            </Select.Trigger>
          </Select.Control>
          <Portal>
            <Select.Positioner>
              <Select.Content>
                {perPageOptions.items.map((pageSize) => (
                  <Select.Item key={pageSize} item={pageSize}>
                    <Select.ItemText>{pageSize}</Select.ItemText>
                    <Select.ItemIndicator />
                  </Select.Item>
                ))}
              </Select.Content>
            </Select.Positioner>
          </Portal>
          <Select.HiddenSelect />
        </Select.Root>
      </div>
      <div className={range}>
        <PageRange />
      </div>
      {count > currentPerPage ? (
        <Pagination.Root
          className={pager}
          count={count}
          pageSize={currentPerPage}
          page={page}
          onPageChange={(details) =>
            // A press at the last page reports the page one is on.
            details.page === page ? undefined : setPage(details.page)
          }
          siblingCount={1}
          boundaryCount={1}
          translations={{
            rootLabel: translate('ra_park_ui.layout.pages', { _: 'Pages' }),
            itemLabel: ({ page: item }) =>
              translate('ra.navigation.page', {
                page: item,
                _: 'Go to page %{page}',
              }),
            prevTriggerLabel: translate('ra.navigation.previous', {
              _: 'Previous',
            }),
            nextTriggerLabel: translate('ra.navigation.next', { _: 'Next' }),
          }}
        >
          <Pagination.PrevTrigger asChild>
            <IconButton
              variant="plain"
              colorPalette="gray"
              size="sm"
              {...endOfPages(page <= 1)}
            >
              <ChevronLeftIcon />
            </IconButton>
          </Pagination.PrevTrigger>
          <Pagination.Items
            ellipsis={ellipsis}
            render={(item) => (
              <IconButton
                size="sm"
                variant={item.selected ? 'outline' : 'plain'}
                colorPalette="gray"
              >
                {item.value}
              </IconButton>
            )}
          />
          <Pagination.NextTrigger asChild>
            <IconButton
              variant="plain"
              colorPalette="gray"
              size="sm"
              {...endOfPages(page * currentPerPage >= count)}
            >
              <ChevronRightIcon />
            </IconButton>
          </Pagination.NextTrigger>
        </Pagination.Root>
      ) : null}
    </div>
  );
}
