// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/switch.tsx`, MIT.
import { Switch } from '@ark-ui/react/switch';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { switchRecipe } from 'park-ui-admin-kit/recipes';

const { withProvider, withContext } = createSlotRecipeContext(switchRecipe);

export const Root = withProvider(Switch.Root, 'root');
const Thumb = withContext(Switch.Thumb, 'thumb');
export const { HiddenInput } = Switch;
export const Label = withContext(Switch.Label, 'label');
export const Control = withContext(Switch.Control, 'control', {
  defaultProps: { children: <Thumb /> },
});
