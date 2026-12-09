// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/breadcrumb.tsx`, MIT.
import { ark } from '@ark-ui/react/factory';
import { createSlotRecipeContext } from 'ra-park-ui/jsx';
import { breadcrumb } from 'ra-park-ui/recipes';
import { ChevronRightIcon } from 'lucide-react';

const { withProvider, withContext } = createSlotRecipeContext(breadcrumb);

export const Root = withProvider(ark.nav, 'root', {
  defaultProps: { 'aria-label': 'breadcrumb' },
});
export const List = withContext(ark.ol, 'list');
export const Item = withContext(ark.li, 'item');
export const Link = withContext(ark.a, 'link');
export const Separator = withContext(ark.li, 'separator', {
  defaultProps: { 'aria-hidden': true, children: <ChevronRightIcon /> },
});
