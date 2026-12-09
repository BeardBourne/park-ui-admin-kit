// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/select.tsx`, MIT.
import type { Assign } from '@ark-ui/react';
import { ark } from '@ark-ui/react/factory';
import {
  type CollectionItem,
  Select,
  type SelectRootComponentProps,
  type SelectRootProps,
  useSelectItemContext,
} from '@ark-ui/react/select';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { select } from 'park-ui-admin-kit/recipes';
import type { HTMLStyledProps } from 'park-ui-admin-kit/types';
import { CheckIcon, ChevronsUpDownIcon } from 'lucide-react';
import type { ComponentProps, ComponentType } from 'react';

const { withProvider, withContext } = createSlotRecipeContext(select);

// Instantiated at Ark's own `CollectionItem` (`any`): inferred, Ark's generic would become `unknown` and reject every
// typed collection.
const StyledRoot = withProvider<
  ComponentType<SelectRootComponentProps<CollectionItem>>
>(Select.Root, 'root');

// Park UI restores Ark's item generic, which the recipe provider erases, with an `as` cast; a generic wrapper does
// the same without one.
export function Root<T extends CollectionItem>(
  props: Assign<ComponentProps<typeof StyledRoot>, SelectRootProps<T>>
) {
  return <StyledRoot {...props} />;
}

export const Content = withContext(Select.Content, 'content');
export const Control = withContext(Select.Control, 'control');
export const IndicatorGroup = withContext(ark.div, 'indicatorGroup');
export const Item = withContext(Select.Item, 'item');
export const Label = withContext(Select.Label, 'label');
export const ItemText = withContext(Select.ItemText, 'itemText');
export const Positioner = withContext(Select.Positioner, 'positioner');
export const Trigger = withContext(Select.Trigger, 'trigger');
export const ValueText = withContext(Select.ValueText, 'valueText');
export const Indicator = withContext(Select.Indicator, 'indicator', {
  defaultProps: { children: <ChevronsUpDownIcon /> },
});
export const { HiddenSelect } = Select;

const StyledItemIndicator = withContext(Select.ItemIndicator, 'itemIndicator');

export function ItemIndicator(props: HTMLStyledProps<'div'>) {
  const item = useSelectItemContext();
  return item.selected ? (
    <StyledItemIndicator {...props}>
      <CheckIcon />
    </StyledItemIndicator>
  ) : (
    <svg aria-hidden="true" focusable="false" />
  );
}
