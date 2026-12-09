// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { Portal } from '@ark-ui/react/portal';
import { css } from 'park-ui-admin-kit/css';
import { useLocales, useLocaleState } from 'ra-core';
import { IconButton } from '../ui/button';
import * as Menu from '../ui/menu';

const hiddenBelowSm = css({ hideBelow: 'sm' });

export function LocalesMenuButton() {
  const languages = useLocales();
  const [locale, setLocale] = useLocaleState();

  if (languages.length <= 1) {
    return null;
  }
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant="plain"
          colorPalette="gray"
          className={hiddenBelowSm}
        >
          {locale.toUpperCase()}
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content>
            <Menu.RadioItemGroup
              value={locale}
              onValueChange={(details) => setLocale(details.value)}
            >
              {languages.map((language) => (
                <Menu.RadioItem key={language.locale} value={language.locale}>
                  {language.name}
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
