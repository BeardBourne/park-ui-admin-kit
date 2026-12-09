// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { Portal } from '@ark-ui/react/portal';
import { css } from 'park-ui-admin-kit/css';
import { Moon, Sun } from 'lucide-react';
import { IconButton } from '../ui/button';
import * as Menu from '../ui/menu';
import { useTheme } from './use-theme';

const hiddenBelowSm = css({ hideBelow: 'sm' });
const sun = css({ _dark: { display: 'none' } });
const moon = css({ display: 'none', _dark: { display: 'block' } });
const srOnly = css({ srOnly: true });

const themes = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
] as const;

export function ThemeModeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant="plain"
          colorPalette="gray"
          className={hiddenBelowSm}
        >
          <Sun className={sun} />
          <Moon className={moon} />
          <span className={srOnly}>Toggle theme</span>
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content>
            <Menu.RadioItemGroup
              value={theme}
              onValueChange={(details) => {
                const option = themes.find(
                  (candidate) => candidate.value === details.value
                );
                if (option) {
                  setTheme(option.value);
                }
              }}
            >
              {themes.map(({ value, label }) => (
                <Menu.RadioItem key={value} value={value}>
                  {label}
                  <Menu.ItemIndicator />
                </Menu.RadioItem>
              ))}
            </Menu.RadioItemGroup>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
