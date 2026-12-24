// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { createListCollection } from '@ark-ui/react/collection';
import { Portal } from '@ark-ui/react/portal';
import { css, cx } from 'park-ui-admin-kit/css';
import { isNil } from 'es-toolkit';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { Translate, useListPaginationContext, useTranslate } from 'ra-core';
import { useId } from 'react';
import { IconButton } from '../ui/button';
import * as Pagination from '../ui/pagination';
import * as Select from '../ui/select';

const wrapper = css({
  alignItems: 'center',
  display: 'flex',
  gap: '4',
  justifyContent: 'flex-end',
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

// Without a known total (partial pagination), Ark's pager is told about one more page while there is a next one.
const itemCount = (
  total: number | undefined,
  page: number,
  pageSize: number,
  hasNextPage: boolean | undefined
) =>
  isNil(total) || total === -1
    ? page * pageSize + (hasNextPage ? 1 : 0)
    : total;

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

  const pageStart = (page - 1) * currentPerPage + 1;
  const pageEnd = hasNextPage ? page * currentPerPage : total;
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
        <Translate
          i18nKey="ra.navigation.page_range_info"
          options={{
            offsetBegin: pageStart,
            offsetEnd: pageEnd,
            total: total === -1 ? pageEnd : total,
          }}
        >
          {!isNil(total)
            ? `${pageStart}-${pageEnd} of ${total === -1 ? pageEnd : total}`
            : null}
        </Translate>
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
