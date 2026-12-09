// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/tabs.tsx`, MIT.
import { Tabs } from '@ark-ui/react/tabs';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { tabs } from 'park-ui-admin-kit/recipes';

const { withProvider, withContext } = createSlotRecipeContext(tabs);

export const Root = withProvider(Tabs.Root, 'root');
export const List = withContext(Tabs.List, 'list');
export const Trigger = withContext(Tabs.Trigger, 'trigger');
export const Content = withContext(Tabs.Content, 'content');
export const Indicator = withContext(Tabs.Indicator, 'indicator');
