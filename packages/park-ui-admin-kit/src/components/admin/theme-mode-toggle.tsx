// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { Portal } from '@ark-ui/react/portal';
import { css } from 'park-ui-admin-kit/css';
import { Moon, Sun } from 'lucide-react';
import { useTranslate } from 'ra-core';
import { IconButton } from '../ui/button';
import * as Menu from '../ui/menu';
import { useTheme } from './use-theme';

const sun = css({ _dark: { display: 'none' } });
const moon = css({ display: 'none', _dark: { display: 'block' } });

const themes = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
] as const;

const useThemeNames = () => {
  const translate = useTranslate();
  return themes.map(({ value, label }) => ({
    value,
    label: translate(`ra_park_ui.layout.theme_${value}`, { _: label }),
  }));
};

export function ThemeModeToggle() {
  const { theme, setTheme } = useTheme();
  const translate = useTranslate();
  const names = useThemeNames();
  const name = names.find(({ value }) => value === theme)?.label;

  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant="plain"
          colorPalette="gray"
          aria-label={translate('ra_park_ui.layout.theme', {
            name,
            _: 'Theme: %{name}',
          })}
        >
          <Sun className={sun} />
          <Moon className={moon} />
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
              {names.map(({ value, label }) => (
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
