// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/alert.tsx`, MIT.
import { ark } from '@ark-ui/react/factory';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { alert } from 'park-ui-admin-kit/recipes';
import { InfoIcon } from 'lucide-react';

const { withProvider, withContext } = createSlotRecipeContext(alert);

export const Root = withProvider(ark.div, 'root', {
  defaultProps: { role: 'alert' },
});
export const Title = withContext(ark.h3, 'title');
export const Description = withContext(ark.div, 'description');
export const Content = withContext(ark.div, 'content');
export const Indicator = withContext(ark.span, 'indicator', {
  defaultProps: { children: <InfoIcon /> },
});
