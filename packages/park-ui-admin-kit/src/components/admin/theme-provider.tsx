// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { useStore } from 'ra-core';
import { type ReactNode, useEffect } from 'react';
import { type Theme, ThemeProviderContext } from './theme-context';

type ThemeProviderProps = {
  children: ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
};

const resolveTheme = (theme: Theme) => {
  switch (theme) {
    case 'system':
      return window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    case 'dark':
    case 'light':
      return theme;
    default:
      throw new Error(`Unknown theme: ${theme satisfies never}`);
  }
};

/**
 * Park UI (and Panda's `_dark` condition) key dark mode on a `dark` class on <html>.
 */
export function ThemeProvider({
  children,
  defaultTheme = 'system',
  storageKey = 'theme',
}: ThemeProviderProps) {
  const [theme, setTheme] = useStore<Theme>(storageKey, defaultTheme);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(resolveTheme(theme));
  }, [theme]);

  return (
    <ThemeProviderContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeProviderContext.Provider>
  );
}
