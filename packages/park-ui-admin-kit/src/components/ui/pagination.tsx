// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/pagination.tsx`, MIT.
import { Pagination, usePaginationContext } from '@ark-ui/react/pagination';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { pagination } from 'park-ui-admin-kit/recipes';
import { EllipsisIcon } from 'lucide-react';
import type { HTMLAttributes, ReactElement, ReactNode } from 'react';
import { IconButton } from './button';

const { withProvider, withContext } = createSlotRecipeContext(pagination);

export const Root = withProvider(Pagination.Root, 'root');
const Item = withContext(Pagination.Item, 'item');
const Ellipsis = withContext(Pagination.Ellipsis, 'ellipsis');
export const PrevTrigger = withContext(Pagination.PrevTrigger, 'prevTrigger');
export const NextTrigger = withContext(Pagination.NextTrigger, 'nextTrigger');

type ItemsProps = HTMLAttributes<HTMLElement> & {
  render: (page: {
    type: 'page';
    value: number;
    selected: boolean;
  }) => ReactNode;
  ellipsis?: ReactElement | undefined;
};

export function Items({ render, ellipsis, ...props }: ItemsProps) {
  const context = usePaginationContext();
  return context.pages.map((page, index) =>
    page.type === 'ellipsis' ? (
      <Ellipsis asChild key={`ellipsis-${index}`} index={index} {...props}>
        {ellipsis ?? (
          <IconButton as="span" colorPalette="gray" variant="plain">
            <EllipsisIcon />
          </IconButton>
        )}
      </Ellipsis>
    ) : (
      <Item asChild key={page.value} type="page" value={page.value} {...props}>
        {render({ ...page, selected: context.page === page.value })}
      </Item>
    )
  );
}
