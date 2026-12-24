// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css } from 'park-ui-admin-kit/css';
import { House, List, Shell } from 'lucide-react';
import {
  LinkBase,
  useCanAccess,
  useCreatePath,
  useDefaultTitle,
  useGetResourceLabel,
  useHasDashboard,
  useMatch,
  useResourceDefinitions,
  useTranslate,
} from 'ra-core';
import { createElement } from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '../ui/sidebar';
import { Skeleton } from '../ui/skeleton';

const brandIcon = css({ boxSize: '5' });

const brandName = css({ fontWeight: 'semibold', fontSize: 'md' });

const skeleton = css({ h: '8', w: 'full' });

/** The name on the link itself: beside a collapsed sidebar only its icon shows, and the text is gone. */
const nameOfLink = (label: string) => ({ 'aria-label': label, title: label });

export function DashboardMenuItem({ onClick }: { onClick?: () => void }) {
  const translate = useTranslate();
  const label = translate('ra.page.dashboard', { _: 'Dashboard' });
  const match = useMatch({ path: '/', end: true });
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={!!match}>
        <LinkBase
          to="/"
          onClick={onClick}
          {...nameOfLink(label)}
          aria-current={match ? 'page' : undefined}
        >
          <House />
          <span>{label}</span>
        </LinkBase>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function ResourceMenuItem({
  name,
  onClick,
}: {
  name: string;
  onClick?: () => void;
}) {
  const { canAccess, isPending } = useCanAccess({
    resource: name,
    action: 'list',
  });
  const resources = useResourceDefinitions();
  const getResourceLabel = useGetResourceLabel();
  const createPath = useCreatePath();
  const to = createPath({ resource: name, type: 'list' });
  const match = useMatch({ path: to, end: false });
  const resource = resources[name];
  const label = getResourceLabel(name, 2);

  if (isPending) {
    return <Skeleton className={skeleton} />;
  }

  if (!resource || !canAccess) {
    return null;
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={!!match}>
        <LinkBase
          to={to}
          state={{ _scrollToTop: true }}
          onClick={onClick}
          {...nameOfLink(label)}
          aria-current={match ? 'page' : undefined}
        >
          {resource.icon === undefined ? (
            <List />
          ) : (
            createElement(resource.icon)
          )}
          <span>{label}</span>
        </LinkBase>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function AppSidebar() {
  const hasDashboard = useHasDashboard();
  const resources = useResourceDefinitions();
  const title = useDefaultTitle();
  const translate = useTranslate();
  const { openMobile, setOpenMobile } = useSidebar();
  const handleClick = () => {
    if (openMobile) {
      setOpenMobile(false);
    }
  };
  return (
    <Sidebar variant="floating" collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <LinkBase
                to="/"
                onClick={handleClick}
                {...(typeof title === 'string' ? nameOfLink(title) : {})}
              >
                <Shell className={brandIcon} />
                <span className={brandName}>{title}</span>
              </LinkBase>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent asChild>
        <nav aria-label={translate('ra_park_ui.layout.menu', { _: 'Menu' })}>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {hasDashboard ? (
                  <DashboardMenuItem onClick={handleClick} />
                ) : null}
                {Object.keys(resources)
                  .filter((name) => resources[name]?.hasList)
                  .map((name) => (
                    <ResourceMenuItem
                      key={name}
                      name={name}
                      onClick={handleClick}
                    />
                  ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </nav>
      </SidebarContent>
      <SidebarFooter />
    </Sidebar>
  );
}
