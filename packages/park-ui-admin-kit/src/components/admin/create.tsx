// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css, cx } from 'park-ui-admin-kit/css';
import {
  CreateBase,
  type CreateBaseProps,
  LinkBase,
  Translate,
  useCreateContext,
  useCreatePath,
  useGetResourceLabel,
  useHasDashboard,
  useResourceContext,
} from 'ra-core';
import type { ReactNode } from 'react';
import { AsideLayout } from './aside-layout';
import { Breadcrumb, BreadcrumbItem, BreadcrumbPage } from './breadcrumb';

const headerClass = css({
  alignItems: 'flex-start',
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2',
  justifyContent: 'space-between',
  my: '2',
});

const titleClass = css({
  fontSize: '2xl',
  fontWeight: 'bold',
  letterSpacing: 'tight',
});

const bodyClass = css({ my: '2' });

export type CreateProps = CreateViewProps & CreateBaseProps;

export function CreateView({
  actions,
  aside,
  disableBreadcrumb,
  title: titleProp,
  children,
  className,
}: CreateViewProps) {
  const context = useCreateContext();

  const resource = useResourceContext();
  if (resource === undefined) {
    throw new Error(
      'The CreateView component must be used within a ResourceContextProvider'
    );
  }
  const getResourceLabel = useGetResourceLabel();
  const listLabel = getResourceLabel(resource, 2);
  const createPath = useCreatePath();
  const listLink = createPath({ resource, type: 'list' });
  const hasDashboard = useHasDashboard();

  return (
    <>
      {!disableBreadcrumb && (
        <Breadcrumb>
          {hasDashboard && (
            <BreadcrumbItem>
              <LinkBase to="/">
                <Translate i18nKey="ra.page.dashboard">Home</Translate>
              </LinkBase>
            </BreadcrumbItem>
          )}
          <BreadcrumbItem>
            <LinkBase to={listLink}>{listLabel}</LinkBase>
          </BreadcrumbItem>
          <BreadcrumbPage>
            <Translate i18nKey="ra.action.create">Create</Translate>
          </BreadcrumbPage>
        </Breadcrumb>
      )}
      <div className={cx(headerClass, className)}>
        <h2 className={titleClass}>
          {titleProp !== undefined ? titleProp : context.defaultTitle}
        </h2>
        {actions}
      </div>
      <AsideLayout aside={aside}>
        <div className={bodyClass}>{children}</div>
      </AsideLayout>
    </>
  );
}

export function Create({
  actions,
  aside,
  children,
  className,
  disableBreadcrumb,
  title,
  ...rest
}: CreateProps) {
  return (
    <CreateBase {...rest}>
      <CreateView
        actions={actions}
        aside={aside}
        className={className}
        disableBreadcrumb={disableBreadcrumb}
        title={title}
      >
        {children}
      </CreateView>
    </CreateBase>
  );
}

export type CreateViewProps = {
  actions?: ReactNode;
  /** Rendered beside the main content on wide screens and below it on narrow ones, inside the record context. */
  aside?: ReactNode;
  disableBreadcrumb?: boolean;
  children: ReactNode;
  className?: string;
  title?: ReactNode | string | false;
};
