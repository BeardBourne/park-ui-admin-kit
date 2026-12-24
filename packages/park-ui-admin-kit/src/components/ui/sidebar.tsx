// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { ark } from '@ark-ui/react/factory';
import { Portal } from '@ark-ui/react/portal';
import { css } from 'park-ui-admin-kit/css';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { raSidebar } from 'park-ui-admin-kit/recipes';
import { PanelLeftIcon } from 'lucide-react';
import { useTranslate } from 'ra-core';
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useIsMobile } from '../../hooks/use-mobile';
import { type ButtonProps, IconButton } from './button';
import { CloseButton } from './close-button';
import * as Drawer from './drawer';

const { withProvider, withContext } = createSlotRecipeContext(raSidebar);

type SidebarContextProps = {
  state: 'expanded' | 'collapsed';
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
};

const SidebarContext = createContext<SidebarContextProps | undefined>(
  undefined
);

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider.');
  }
  return context;
};

const SidebarProviderRoot = withProvider(ark.div, 'provider');

export type SidebarProviderProps = ComponentProps<
  typeof SidebarProviderRoot
> & {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

const isToggleShortcut = (event: KeyboardEvent) =>
  event.key === 'b' && (event.metaKey || event.ctrlKey);

export function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  children,
  ...props
}: SidebarProviderProps) {
  const isMobile = useIsMobile();
  const [openMobile, setOpenMobile] = useState(false);
  const [openInternal, setOpenInternal] = useState(defaultOpen);
  const open = openProp ?? openInternal;
  const setOpen = (value: boolean) =>
    onOpenChange ? onOpenChange(value) : setOpenInternal(value);
  const toggleSidebar = () =>
    isMobile ? setOpenMobile((previous) => !previous) : setOpen(!open);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isToggleShortcut(event)) {
        event.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  return (
    <SidebarContext.Provider
      value={{
        state: open ? 'expanded' : 'collapsed',
        open,
        setOpen,
        isMobile,
        openMobile,
        setOpenMobile,
        toggleSidebar,
      }}
    >
      <SidebarProviderRoot {...props}>{children}</SidebarProviderRoot>
    </SidebarContext.Provider>
  );
}

const Spacer = withContext(ark.div, 'spacer');
const Panel = withContext(ark.div, 'panel');
const Inner = withContext(ark.div, 'inner');

const displayContents = css({ display: 'contents' });

export type SidebarProps = {
  children?: ReactNode;
  /** `offcanvas` is treated like `icon`: the desktop sidebar always collapses to its icon rail. */
  collapsible?: 'offcanvas' | 'icon' | 'none';
  /** Accepted for shadcn compatibility; the sidebar is always rendered as a floating panel. */
  variant?: 'sidebar' | 'floating' | 'inset';
  side?: 'left' | 'right';
};

export function Sidebar({
  children,
  collapsible = 'icon',
  side = 'left',
}: SidebarProps) {
  const { state, isMobile, openMobile, setOpenMobile } = useSidebar();
  const translate = useTranslate();
  return isMobile ? (
    <Drawer.Root
      open={openMobile}
      onOpenChange={(details) => setOpenMobile(details.open)}
      placement={side === 'left' ? 'start' : 'end'}
      size="xs"
    >
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content
            aria-label={translate('ra_park_ui.layout.menu', { _: 'Menu' })}
          >
            <Inner>{children}</Inner>
            <Drawer.CloseTrigger asChild>
              <CloseButton
                aria-label={translate('ra.action.close_menu', {
                  _: 'Close menu',
                })}
              />
            </Drawer.CloseTrigger>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  ) : (
    <div
      className={displayContents}
      data-state={state}
      data-collapsible={collapsible}
      data-slot="sidebar"
    >
      <Spacer />
      <Panel>
        <Inner>{children}</Inner>
      </Panel>
    </div>
  );
}

export function SidebarTrigger({ onClick, ...props }: ButtonProps) {
  const { isMobile, open, openMobile, toggleSidebar } = useSidebar();
  const translate = useTranslate();
  const isOpen = isMobile ? openMobile : open;
  return (
    <IconButton
      variant="plain"
      colorPalette="gray"
      data-slot="sidebar-trigger"
      aria-expanded={isOpen}
      aria-label={
        isOpen
          ? translate('ra.action.close_menu', { _: 'Close menu' })
          : translate('ra.action.open_menu', { _: 'Open menu' })
      }
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      {...props}
    >
      <PanelLeftIcon />
    </IconButton>
  );
}

export const SidebarInset = withContext(ark.main, 'inset');
export const SidebarHeader = withContext(ark.div, 'header');
export const SidebarContent = withContext(ark.div, 'content');
export const SidebarFooter = withContext(ark.div, 'footer');
export const SidebarGroup = withContext(ark.div, 'group');
export const SidebarGroupContent = withContext(ark.div, 'groupContent');
export const SidebarMenu = withContext(ark.ul, 'menu');
export const SidebarMenuItem = withContext(ark.li, 'menuItem');

const MenuButton = withContext(ark.button, 'menuButton');

export function SidebarMenuButton({
  isActive = false,
  ...props
}: ComponentProps<typeof MenuButton> & { isActive?: boolean }) {
  return (
    <MenuButton
      data-slot="sidebar-menu-button"
      data-active={isActive}
      {...props}
    />
  );
}
