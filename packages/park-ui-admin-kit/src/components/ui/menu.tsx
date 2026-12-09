// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/menu.tsx`, MIT.
import { Menu, useMenuItemContext } from '@ark-ui/react/menu';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { menu } from 'park-ui-admin-kit/recipes';
import type { HTMLStyledProps } from 'park-ui-admin-kit/types';
import { CheckIcon } from 'lucide-react';

const { withRootProvider, withContext } = createSlotRecipeContext(menu);

export const Root = withRootProvider(Menu.Root, {
  defaultProps: { unmountOnExit: true, lazyMount: true },
});
export const CheckboxItem = withContext(Menu.CheckboxItem, 'item');
export const Content = withContext(Menu.Content, 'content');
export const Item = withContext(Menu.Item, 'item');
export const ItemGroup = withContext(Menu.ItemGroup, 'itemGroup');
export const ItemGroupLabel = withContext(
  Menu.ItemGroupLabel,
  'itemGroupLabel'
);
export const Positioner = withContext(Menu.Positioner, 'positioner');
export const RadioItem = withContext(Menu.RadioItem, 'item');
export const RadioItemGroup = withContext(Menu.RadioItemGroup, 'itemGroup');
export const Separator = withContext(Menu.Separator, 'separator');
export const Trigger = withContext(Menu.Trigger, 'trigger');

const StyledItemIndicator = withContext(Menu.ItemIndicator, 'itemIndicator');

export function ItemIndicator(props: HTMLStyledProps<'div'>) {
  const item = useMenuItemContext();
  return item.checked ? (
    <StyledItemIndicator {...props}>
      <CheckIcon />
    </StyledItemIndicator>
  ) : (
    <svg aria-hidden="true" focusable="false" />
  );
}
