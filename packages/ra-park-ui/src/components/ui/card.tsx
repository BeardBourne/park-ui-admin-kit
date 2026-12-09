// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/card.tsx`, MIT.
import { ark } from '@ark-ui/react/factory';
import { createSlotRecipeContext } from 'ra-park-ui/jsx';
import { card } from 'ra-park-ui/recipes';

const { withProvider } = createSlotRecipeContext(card);

export const Root = withProvider(ark.div, 'root');
