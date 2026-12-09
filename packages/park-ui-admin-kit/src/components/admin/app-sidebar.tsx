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

export function DashboardMenuItem({ onClick }: { onClick?: () => void }) {
  const translate = useTranslate();
  const label = translate('ra.page.dashboard', { _: 'Dashboard' });
  const match = useMatch({ path: '/', end: true });
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={!!match}>
        <LinkBase to="/" onClick={onClick}>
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

  if (isPending) {
    return <Skeleton className={skeleton} />;
  }

  if (!resource || !canAccess) {
    return null;
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={!!match}>
        <LinkBase to={to} state={{ _scrollToTop: true }} onClick={onClick}>
          {resource.icon === undefined ? (
            <List />
          ) : (
            createElement(resource.icon)
          )}
          <span>{getResourceLabel(name, 2)}</span>
        </LinkBase>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function AppSidebar() {
  const hasDashboard = useHasDashboard();
  const resources = useResourceDefinitions();
  const title = useDefaultTitle();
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
              <LinkBase to="/">
                <Shell className={brandIcon} />
                <span className={brandName}>{title}</span>
              </LinkBase>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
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
      </SidebarContent>
      <SidebarFooter />
    </Sidebar>
  );
}
