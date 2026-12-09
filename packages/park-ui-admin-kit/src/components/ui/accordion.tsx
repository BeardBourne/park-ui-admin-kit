// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/accordion.tsx`, MIT.
import { Accordion } from '@ark-ui/react/accordion';
import { ark } from '@ark-ui/react/factory';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { accordion } from 'park-ui-admin-kit/recipes';
import { ChevronDownIcon } from 'lucide-react';

const { withProvider, withContext } = createSlotRecipeContext(accordion);

export const Root = withProvider(Accordion.Root, 'root');
export const Item = withContext(Accordion.Item, 'item');
export const ItemContent = withContext(Accordion.ItemContent, 'itemContent');
export const ItemIndicator = withContext(
  Accordion.ItemIndicator,
  'itemIndicator',
  { defaultProps: { children: <ChevronDownIcon /> } }
);
export const ItemTrigger = withContext(Accordion.ItemTrigger, 'itemTrigger');
export const ItemBody = withContext(ark.div, 'itemBody');
