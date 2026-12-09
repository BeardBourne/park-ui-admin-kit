// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css, cx } from 'park-ui-admin-kit/css';
import { isNil } from 'es-toolkit';
import {
  EditBase,
  type EditBaseProps,
  LinkBase,
  Translate,
  useCreatePath,
  useEditContext,
  useGetRecordRepresentation,
  useGetResourceLabel,
  useHasDashboard,
  useResourceContext,
  useResourceDefinition,
} from 'ra-core';
import type { ReactNode } from 'react';
import { AsideLayout } from './aside-layout';
import { Breadcrumb, BreadcrumbItem, BreadcrumbPage } from './breadcrumb';
import { DeleteButton } from './delete-button';
import { ShowButton } from './show-button';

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
  gap: '2',
  justifyContent: 'flex-end',
});

const bodyClass = css({ my: '2' });

export interface EditProps extends EditViewProps, EditBaseProps {}

export function EditView({
  aside,
  disableBreadcrumb,
  title: titleProp,
  actions,
  className,
  children,
}: EditViewProps) {
  const context = useEditContext();

  const resource = useResourceContext();
  if (resource === undefined) {
    throw new Error(
      'The EditView component must be used within a ResourceContextProvider'
    );
  }
  const getResourceLabel = useGetResourceLabel();
  const listLabel = getResourceLabel(resource, 2);
  const createPath = useCreatePath();
  const listLink = createPath({ resource, type: 'list' });

  const getRecordRepresentation = useGetRecordRepresentation(resource);
  const recordRepresentation = getRecordRepresentation(context.record);

  const { hasShow } = useResourceDefinition({ resource });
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
          <div className={actionsClass}>
            {hasShow ? <ShowButton /> : null}
            <DeleteButton />
          </div>
        )}
      </div>
      <AsideLayout aside={aside}>
        <div className={bodyClass}>{children}</div>
      </AsideLayout>
    </>
  );
}

export function Edit({
  actions,
  aside,
  children,
  className,
  disableBreadcrumb,
  title,
  ...rest
}: EditProps) {
  return (
    <EditBase {...rest}>
      <EditView
        actions={actions}
        aside={aside}
        className={className}
        disableBreadcrumb={disableBreadcrumb}
        title={title}
      >
        {children}
      </EditView>
    </EditBase>
  );
}

export interface EditViewProps {
  /** Rendered beside the main content on wide screens and below it on narrow ones, inside the record context. */
  aside?: ReactNode;
  disableBreadcrumb?: boolean;
  title?: ReactNode | string | false;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
}
