// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { Portal } from '@ark-ui/react/portal';
import { useLocales, useLocaleState, useTranslate } from 'ra-core';
import { useEffect, useRef } from 'react';
import { IconButton } from '../ui/button';
import * as Menu from '../ui/menu';

// A new language remounts everything under `<Admin>`, this button too, and the focus would be nowhere.
let isFocusDue = false;

export function LocalesMenuButton() {
  const languages = useLocales();
  const [locale, setLocale] = useLocaleState();
  const translate = useTranslate();
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isFocusDue) {
      isFocusDue = false;
      trigger.current?.focus();
    }
  }, []);

  if (languages.length <= 1) {
    return null;
  }
  const code = locale.toUpperCase();
  const name = languages.find((language) => language.locale === locale)?.name;
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          ref={trigger}
          variant="plain"
          colorPalette="gray"
          aria-label={translate('ra_park_ui.layout.language', {
            name: name === undefined ? code : `${name} (${code})`,
            _: 'Language: %{name}',
          })}
        >
          {code}
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content>
            <Menu.RadioItemGroup
              value={locale}
              onValueChange={(details) => {
                isFocusDue = details.value !== locale;
                setLocale(details.value);
              }}
            >
              {languages.map((language) => (
                <Menu.RadioItem
                  key={language.locale}
                  value={language.locale}
                  lang={language.locale}
                >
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
