// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/drawer.tsx`, MIT.
import { Dialog } from '@ark-ui/react/dialog';
import { ark } from '@ark-ui/react/factory';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { drawer } from 'park-ui-admin-kit/recipes';

const { withRootProvider, withContext } = createSlotRecipeContext(drawer);

export const Root = withRootProvider(Dialog.Root, {
  defaultProps: { unmountOnExit: true, lazyMount: true },
});
export const Backdrop = withContext(Dialog.Backdrop, 'backdrop');
export const CloseTrigger = withContext(Dialog.CloseTrigger, 'closeTrigger');
export const Positioner = withContext(Dialog.Positioner, 'positioner');
export const Content = withContext(Dialog.Content, 'content');
export const Title = withContext(Dialog.Title, 'title');
export const Description = withContext(Dialog.Description, 'description');
export const Trigger = withContext(Dialog.Trigger, 'trigger');
export const Body = withContext(ark.div, 'body');
export const Header = withContext(ark.div, 'header');
export const Footer = withContext(ark.div, 'footer');
