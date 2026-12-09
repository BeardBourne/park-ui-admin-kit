// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/card.tsx`, MIT.
import { ark } from '@ark-ui/react/factory';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { card } from 'park-ui-admin-kit/recipes';

const { withProvider } = createSlotRecipeContext(card);

export const Root = withProvider(ark.div, 'root');
