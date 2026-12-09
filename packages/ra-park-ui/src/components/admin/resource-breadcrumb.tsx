// The trails of Shadcn Admin Kit's (https://github.com/marmelab/shadcn-admin-kit, MIT) `List`, `Create`, `Edit` and
// `Show` views (main, 2026-12) as one component, for pages built on the `*Base` controllers.
import {
  LinkBase,
  type RaRecord,
  Translate,
  useCreatePath,
  useGetRecordRepresentation,
  useGetResourceLabel,
  useHasDashboard,
  useRecordContext,
  useResourceContext,
  useResourceDefinition,
  useTranslate,
} from 'ra-core';
import type { ReactNode } from 'react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbPage,
  BreadcrumbTrail,
} from './breadcrumb';

function useResourceItems(
  props: ResourceBreadcrumbProps
): Array<ResourceBreadcrumbItem> {
  const resource = useResourceContext(props);
  if (resource === undefined) {
    throw new Error(
      'ResourceBreadcrumb must be used within a ResourceContextProvider or given a resource'
    );
  }
  const record = useRecordContext(props);
  const { hasList, hasShow, hasEdit } = useResourceDefinition({ resource });
  const getResourceLabel = useGetResourceLabel();
  const getRecordRepresentation = useGetRecordRepresentation(resource);
  const createPath = useCreatePath();
  const page = props.page ?? (record === undefined ? 'list' : 'show');
  const translate = useTranslate();

  const list = {
    label: getResourceLabel(resource, 2),
    to: hasList ? createPath({ resource, type: 'list' }) : undefined,
  };
  // Only an appended item makes the record a link: to its show page, else to its edit page unless that is this page.
  const recordTo = (id: RaRecord['id']) =>
    hasShow
      ? createPath({ resource, type: 'show', id })
      : hasEdit && page !== 'edit'
        ? createPath({ resource, type: 'edit', id })
        : undefined;
  const recordItems =
    record === undefined
      ? []
      : [{ label: getRecordRepresentation(record), to: recordTo(record.id) }];

  switch (page) {
    case 'list':
      return [list];
    case 'create':
      return [list, { label: translate('ra.action.create') }];
    case 'show':
    case 'edit':
      return [list, ...recordItems];
    default:
      throw new Error(
        `Unknown ResourceBreadcrumb page: ${page satisfies never}`
      );
  }
}

/**
 * The trail to the current page, from ra-core's contexts, as sak's views draw it: 「Posts › Hello world」 on a show or
 * edit page, 「Posts › Create」 on a create page, 「Posts」 on a list page. Every item but the last links to its page
 * (the list, the record's show or edit page) when the resource has one. 「Home」 leads the trail when the admin has a
 * dashboard. Beyond sak: `prepend` / `append` items, and plain text for a page the resource lacks.
 *
 * @example
 * // A sub-page of a record: the record becomes a link, the appended item is the current page.
 * <ResourceBreadcrumb page="show" append={[{ label: 'resources.projects.viewer' }]} />
 */
export function ResourceBreadcrumb(props: ResourceBreadcrumbProps) {
  const { append = [], className, portal = false, prepend = [] } = props;
  const resourceItems = useResourceItems(props);
  const hasDashboard = useHasDashboard();
  const translate = useTranslate();
  const home = hasDashboard
    ? [
        {
          label: <Translate i18nKey="ra.page.dashboard">Home</Translate>,
          to: '/',
        },
      ]
    : [];
  // The resource's own items arrive translated; only the caller's labels are keys.
  const translated = ({ label, to }: ResourceBreadcrumbItem) => ({
    label: typeof label === 'string' ? translate(label, { _: label }) : label,
    to,
  });
  const items = [
    ...home,
    ...prepend.map(translated),
    ...resourceItems,
    ...append.map(translated),
  ];

  const trail = items.map(({ label, to }, index) =>
    index === items.length - 1 ? (
      <BreadcrumbPage key={index}>{label}</BreadcrumbPage>
    ) : (
      <BreadcrumbItem key={index}>
        {to === undefined ? label : <LinkBase to={to}>{label}</LinkBase>}
      </BreadcrumbItem>
    )
  );

  return portal ? (
    <Breadcrumb>{trail}</Breadcrumb>
  ) : (
    <BreadcrumbTrail className={className}>{trail}</BreadcrumbTrail>
  );
}

export interface ResourceBreadcrumbItem {
  /** A translation key or the text itself, or any element. */
  label: ReactNode;
  /** Where it links; the last item never links. */
  to?: string;
}

export interface ResourceBreadcrumbProps {
  /** Default: `'show'` with a record in context, else `'list'`. */
  page?: 'list' | 'create' | 'edit' | 'show';
  /** Default: the resource context. */
  resource?: string;
  /** Default: the record context. */
  record?: RaRecord;
  /** Items before the resource's list, after the dashboard. */
  prepend?: ReadonlyArray<ResourceBreadcrumbItem>;
  /** Items after the page's own, e.g. a sub-page of the record. The last item is the current page. */
  append?: ReadonlyArray<ResourceBreadcrumbItem>;
  /** Renders into the layout's header (as `Show`, `Edit`, … do) instead of in place. */
  portal?: boolean;
  className?: string;
}
