// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { useContext } from 'react';
import { ThemeProviderContext } from './theme-context';

/** Outside a `ThemeProvider` this reads the context default: `system`, with a no-op `setTheme`. */
export const useTheme = () => useContext(ThemeProviderContext);
