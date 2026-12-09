// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css, cx } from 'park-ui-admin-kit/css';
import {
  FilterContext,
  LinkBase,
  ListBase,
  type ListBaseProps,
  type ListControllerResult,
  type RaRecord,
  Translate,
  useGetResourceLabel,
  useHasDashboard,
  useResourceContext,
  useResourceDefinition,
  useTranslate,
} from 'ra-core';
import type { ReactElement, ReactNode } from 'react';
import { AsideLayout } from './aside-layout';
import { Breadcrumb, BreadcrumbItem, BreadcrumbPage } from './breadcrumb';
import { CreateButton } from './create-button';
import { ExportButton } from './export-button';
import { FilterButton, FilterForm } from './filter-form';
import { ListPagination } from './list-pagination';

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
  mb: '2',
});

const actionsClass = css({ alignItems: 'center', display: 'flex', gap: '2' });

const bodyClass = css({ my: '2' });

const defaultPagination = <ListPagination />;

export function ListView<RecordType extends RaRecord = RaRecord>(
  props: ListViewProps<RecordType>
) {
  const {
    disableBreadcrumb,
    filters,
    pagination = defaultPagination,
    title: titleProp,
    children,
    actions,
    aside,
  } = props;
  const translate = useTranslate();
  const resource = useResourceContext();
  if (resource === undefined) {
    throw new Error(
      'The ListView component must be used within a ResourceContextProvider'
    );
  }
  const getResourceLabel = useGetResourceLabel();
  const resourceLabel = getResourceLabel(resource, 2);
  const finalTitle =
    titleProp !== undefined
      ? titleProp
      : translate('ra.page.list', { name: resourceLabel });
  const { hasCreate } = useResourceDefinition({ resource });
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
          <BreadcrumbPage>{resourceLabel}</BreadcrumbPage>
        </Breadcrumb>
      )}
      <FilterContext.Provider value={filters}>
        <div className={headerClass}>
          <h2 className={titleClass}>{finalTitle}</h2>
          {actions ?? (
            <div className={actionsClass}>
              {filters !== undefined && filters.length > 0 ? (
                <FilterButton />
              ) : null}
              {hasCreate ? <CreateButton /> : null}
              <ExportButton />
            </div>
          )}
        </div>
        <FilterForm />
        <AsideLayout aside={aside}>
          <div className={cx(bodyClass, props.className)}>{children}</div>
          {pagination}
        </AsideLayout>
      </FilterContext.Provider>
    </>
  );
}

export function List<RecordType extends RaRecord = RaRecord>(
  props: ListProps<RecordType>
) {
  const {
    debounce,
    disableAuthentication,
    disableSyncWithLocation,
    exporter,
    filter,
    filterDefaultValues,
    loading,
    perPage,
    queryOptions,
    resource,
    sort,
    storeKey,
    ...rest
  } = props;

  return (
    <ListBase<RecordType>
      debounce={debounce}
      disableAuthentication={disableAuthentication}
      disableSyncWithLocation={disableSyncWithLocation}
      exporter={exporter}
      filter={filter}
      filterDefaultValues={filterDefaultValues}
      loading={loading}
      perPage={perPage}
      queryOptions={queryOptions}
      resource={resource}
      sort={sort}
      storeKey={storeKey}
    >
      <ListView<RecordType> {...rest} />
    </ListBase>
  );
}

export interface ListProps<RecordType extends RaRecord = RaRecord>
  extends ListBaseProps<RecordType>, ListViewProps<RecordType> {}

export interface ListViewProps<RecordType extends RaRecord = RaRecord> {
  children?: ReactNode;
  disableBreadcrumb?: boolean;
  render?: (props: ListControllerResult<RecordType, Error>) => ReactNode;
  actions?: ReactElement | false;
  /** Rendered beside the list on wide screens and below it on narrow ones, inside the list context. */
  aside?: ReactNode;
  filters?: Array<ReactNode>;
  pagination?: ReactNode;
  title?: ReactNode | string | false;
  className?: string;
}
