// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/radio-group.tsx`, MIT.
import { RadioGroup } from '@ark-ui/react/radio-group';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { radioGroup } from 'park-ui-admin-kit/recipes';

const { withProvider, withContext } = createSlotRecipeContext(radioGroup);

export const Root = withProvider(RadioGroup.Root, 'root');
export const Item = withContext(RadioGroup.Item, 'item');
export const ItemControl = withContext(RadioGroup.ItemControl, 'itemControl');
export const ItemText = withContext(RadioGroup.ItemText, 'itemText');
export const Label = withContext(RadioGroup.Label, 'label');
export const { ItemHiddenInput } = RadioGroup;
