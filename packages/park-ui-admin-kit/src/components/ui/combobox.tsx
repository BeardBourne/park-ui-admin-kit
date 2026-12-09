// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/combobox.tsx`, MIT.
import { Combobox, useComboboxItemContext } from '@ark-ui/react/combobox';
import { ark } from '@ark-ui/react/factory';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { combobox } from 'park-ui-admin-kit/recipes';
import { CheckIcon, ChevronsUpDownIcon, XIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

const { withProvider, withContext } = createSlotRecipeContext(combobox);

export const Root = withProvider(Combobox.Root, 'root', {
  defaultProps: { positioning: { sameWidth: false } },
});
export const ClearTrigger = withContext(Combobox.ClearTrigger, 'clearTrigger', {
  defaultProps: { children: <XIcon /> },
});
export const Content = withContext(Combobox.Content, 'content');
export const Control = withContext(Combobox.Control, 'control');
export const Empty = withContext(Combobox.Empty, 'empty');
export const IndicatorGroup = withContext(ark.div, 'indicatorGroup');
export const Input = withContext(Combobox.Input, 'input');
export const Item = withContext(Combobox.Item, 'item');
export const ItemText = withContext(Combobox.ItemText, 'itemText');
export const Positioner = withContext(Combobox.Positioner, 'positioner');
export const Trigger = withContext(Combobox.Trigger, 'trigger', {
  defaultProps: { children: <ChevronsUpDownIcon /> },
});

const StyledItemIndicator = withContext(
  Combobox.ItemIndicator,
  'itemIndicator'
);

export function ItemIndicator(
  props: ComponentProps<typeof StyledItemIndicator>
) {
  const item = useComboboxItemContext();
  return item.selected ? (
    <StyledItemIndicator {...props}>
      <CheckIcon />
    </StyledItemIndicator>
  ) : (
    <svg aria-hidden="true" focusable="false" />
  );
}
