// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/popover.tsx`, MIT.
import { Popover } from '@ark-ui/react/popover';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { popover } from 'park-ui-admin-kit/recipes';

const { withRootProvider, withContext } = createSlotRecipeContext(popover);

export const Root = withRootProvider(Popover.Root, {
  defaultProps: { unmountOnExit: true, lazyMount: true },
});
export const Content = withContext(Popover.Content, 'content');
export const Positioner = withContext(Popover.Positioner, 'positioner');
export const Trigger = withContext(Popover.Trigger, 'trigger');
