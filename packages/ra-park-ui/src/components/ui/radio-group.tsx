// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/radio-group.tsx`, MIT.
import { RadioGroup } from '@ark-ui/react/radio-group';
import { createSlotRecipeContext } from 'ra-park-ui/jsx';
import { radioGroup } from 'ra-park-ui/recipes';

const { withProvider, withContext } = createSlotRecipeContext(radioGroup);

export const Root = withProvider(RadioGroup.Root, 'root');
export const Item = withContext(RadioGroup.Item, 'item');
export const ItemControl = withContext(RadioGroup.ItemControl, 'itemControl');
export const ItemText = withContext(RadioGroup.ItemText, 'itemText');
export const { ItemHiddenInput } = RadioGroup;
