// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { Portal } from '@ark-ui/react/portal';
import { css } from 'park-ui-admin-kit/css';
import { LogOut } from 'lucide-react';
import {
  Translate,
  useAuthProvider,
  useGetIdentity,
  useLogout,
  UserMenuContext,
  useTranslate,
} from 'ra-core';
import { Children, type ReactNode, useState } from 'react';
import * as Avatar from '../ui/avatar';
import { IconButton } from '../ui/button';
import * as Menu from '../ui/menu';

const trigger = css({ ml: '2', rounded: 'full' });
const content = css({ w: '56' });

export type UserMenuProps = { children?: ReactNode };

export function UserMenu({ children }: UserMenuProps) {
  const authProvider = useAuthProvider();
  const { data: identity } = useGetIdentity();
  const logout = useLogout();
  const translate = useTranslate();
  const [open, setOpen] = useState(false);

  if (!authProvider) {
    return null;
  }

  return (
    <UserMenuContext.Provider value={{ onClose: () => setOpen(false) }}>
      <Menu.Root
        open={open}
        onOpenChange={(details) => setOpen(details.open)}
        positioning={{ placement: 'bottom-end' }}
      >
        <Menu.Trigger asChild>
          <IconButton
            variant="plain"
            colorPalette="gray"
            size="sm"
            className={trigger}
            aria-label={translate('ra.auth.user_menu', { _: 'Profile' })}
          >
            <Avatar.Root size="xs">
              <Avatar.Image src={identity?.avatar} role="presentation" />
              <Avatar.Fallback name={identity?.fullName} />
            </Avatar.Root>
          </IconButton>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content className={content}>
              {identity?.fullName === undefined ? null : (
                <Menu.ItemGroup>
                  <Menu.ItemGroupLabel>{identity.fullName}</Menu.ItemGroupLabel>
                </Menu.ItemGroup>
              )}
              {children}
              {Children.count(children) > 0 && <Menu.Separator />}
              <Menu.Item value="logout" onClick={() => logout()}>
                <LogOut />
                <Translate i18nKey="ra.auth.logout">Log out</Translate>
              </Menu.Item>
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </UserMenuContext.Provider>
  );
}
