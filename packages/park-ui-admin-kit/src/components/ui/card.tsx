// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/card.tsx`, MIT.
import { ark } from '@ark-ui/react/factory';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { card } from 'park-ui-admin-kit/recipes';

const { withProvider, withContext } = createSlotRecipeContext(card);

export const Root = withProvider(ark.div, 'root');
export const Header = withContext(ark.div, 'header');
export const Title = withContext(ark.h3, 'title');
export const Description = withContext(ark.div, 'description');
export const Body = withContext(ark.div, 'body');
export const Footer = withContext(ark.div, 'footer');
