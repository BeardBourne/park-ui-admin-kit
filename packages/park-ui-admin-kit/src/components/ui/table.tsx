// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/table.tsx`, MIT.
import { ark } from '@ark-ui/react/factory';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { table } from 'park-ui-admin-kit/recipes';

const { withProvider, withContext } = createSlotRecipeContext(table);

export const Root = withProvider(ark.table, 'root');
export const Body = withContext(ark.tbody, 'body');
export const Cell = withContext(ark.td, 'cell');
export const Head = withContext(ark.thead, 'head');
export const Header = withContext(ark.th, 'header');
export const Row = withContext(ark.tr, 'row');
