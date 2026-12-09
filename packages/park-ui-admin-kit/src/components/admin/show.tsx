// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css, cx } from 'park-ui-admin-kit/css';
import { isNil } from 'es-toolkit';
import {
  LinkBase,
  ShowBase,
  type ShowBaseProps,
  Translate,
  useCreatePath,
  useGetRecordRepresentation,
  useGetResourceLabel,
  useHasDashboard,
  useResourceContext,
  useResourceDefinition,
  useShowContext,
} from 'ra-core';
import type { ReactNode } from 'react';
import { AsideLayout } from './aside-layout';
import { Breadcrumb, BreadcrumbItem, BreadcrumbPage } from './breadcrumb';
import { EditButton } from './edit-button';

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

const actionsClass = css({
  alignItems: 'center',
  display: 'flex',
  justifyContent: 'flex-end',
});

const bodyClass = css({ my: '2' });

export interface ShowProps
  extends ShowViewProps, Omit<ShowBaseProps, 'children'> {}

export function ShowView({
  actions,
  aside,
  children,
  className,
  disableBreadcrumb,
  title: titleProp,
}: ShowViewProps) {
  const context = useShowContext();

  const resource = useResourceContext();
  if (resource === undefined) {
    throw new Error(
      'The ShowView component must be used within a ResourceContextProvider'
    );
  }
  const getResourceLabel = useGetResourceLabel();
  const listLabel = getResourceLabel(resource, 2);
  const createPath = useCreatePath();
  const listLink = createPath({ resource, type: 'list' });

  const getRecordRepresentation = useGetRecordRepresentation(resource);
  const recordRepresentation = getRecordRepresentation(context.record);

  const { hasEdit } = useResourceDefinition({ resource });
  const hasDashboard = useHasDashboard();

  if (context.isLoading || isNil(context.record)) {
    return null;
  }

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
          <BreadcrumbPage>{recordRepresentation}</BreadcrumbPage>
        </Breadcrumb>
      )}
      <div className={cx(headerClass, className)}>
        <h2 className={titleClass}>
          {titleProp !== undefined ? titleProp : context.defaultTitle}
        </h2>
        {actions ?? (
          <div className={actionsClass}>{hasEdit ? <EditButton /> : null}</div>
        )}
      </div>
      <AsideLayout aside={aside}>
        <div className={bodyClass}>{children}</div>
      </AsideLayout>
    </>
  );
}

export function Show({
  actions,
  aside,
  children,
  className,
  disableAuthentication,
  disableBreadcrumb,
  id,
  loading,
  queryOptions,
  render,
  resource,
  title,
}: ShowProps) {
  return (
    <ShowBase
      id={id}
      resource={resource}
      queryOptions={queryOptions}
      disableAuthentication={disableAuthentication}
      render={render}
      loading={loading}
    >
      <ShowView
        title={title}
        actions={actions}
        aside={aside}
        className={className}
        disableBreadcrumb={disableBreadcrumb}
      >
        {children}
      </ShowView>
    </ShowBase>
  );
}

export interface ShowViewProps {
  actions?: ReactNode;
  /** Rendered beside the main content on wide screens and below it on narrow ones, inside the record context. */
  aside?: ReactNode;
  disableBreadcrumb?: boolean;
  children: ReactNode;
  className?: string;
  emptyWhileLoading?: boolean;
  title?: ReactNode | string | false;
}
