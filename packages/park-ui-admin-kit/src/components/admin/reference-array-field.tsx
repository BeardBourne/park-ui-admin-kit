// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import type { UseQueryOptions } from '@tanstack/react-query';
import {
  type ExtractRecordPaths,
  type FilterPayload,
  type HintedString,
  type ListControllerResult,
  type RaRecord,
  ReferenceArrayFieldBase,
  type SortPayload,
  useListContext,
} from 'ra-core';
import type { ReactElement, ReactNode } from 'react';
import { isEmptyList } from '../../lib/isEmptyList';
import { isEmptyNode } from '../../lib/isEmptyNode';
import { SingleFieldList } from './single-field-list';

export function ReferenceArrayFieldView(props: ReferenceArrayFieldViewProps) {
  const {
    children = <SingleFieldList />,
    className,
    empty,
    error: errorElement,
    loading,
    pagination,
  } = props;
  const listContext = useListContext();
  const { isPending, error, total } = listContext;

  return (
    <div className={className}>
      {isPending && loading !== false ? (
        loading
      ) : error && errorElement !== false ? (
        errorElement
      ) : isEmptyList(listContext) && empty !== false ? (
        empty
      ) : (
        <span>
          {children}
          {!isEmptyNode(pagination) && total !== undefined ? pagination : null}
        </span>
      )}
    </div>
  );
}

/**
 * Displays multiple related records by following an array of foreign keys.
 *
 * This field fetches related records using an array of IDs and renders them using a child component
 * (SingleFieldList by default). It supports custom sorting, filtering, and rendering with DataTable or other list
 * components. To be used with RecordField or DataTable.Col components, or anywhere a RecordContext is available.
 *
 * @example
 * <DataTable.Col source="tag_ids" label="Tags">
 *   <ReferenceArrayField reference="tags" source="tag_ids" />
 * </DataTable.Col>
 */
export function ReferenceArrayField<
  RecordType extends RaRecord = RaRecord,
  ReferenceRecordType extends RaRecord = RaRecord,
>(props: ReferenceArrayFieldProps<RecordType, ReferenceRecordType>) {
  const {
    filter,
    page = 1,
    perPage,
    reference,
    resource,
    sort,
    source,
    queryOptions,
    render,
    ...rest
  } = props;
  return (
    <ReferenceArrayFieldBase
      filter={filter}
      page={page}
      perPage={perPage}
      reference={reference}
      resource={resource}
      sort={sort}
      source={source}
      queryOptions={queryOptions}
      render={render}
    >
      <ReferenceArrayFieldView {...rest} />
    </ReferenceArrayFieldBase>
  );
}

export interface ReferenceArrayFieldProps<
  RecordType extends RaRecord = RaRecord,
  ReferenceRecordType extends RaRecord = RaRecord,
> extends ReferenceArrayFieldViewProps {
  filter?: FilterPayload;
  page?: number;
  pagination?: ReactElement;
  perPage?: number;
  reference: string;
  resource?: string;
  source: NoInfer<HintedString<ExtractRecordPaths<RecordType>>>;
  sort?: SortPayload;
  queryOptions?: Omit<
    UseQueryOptions<Array<ReferenceRecordType>, Error>,
    'queryFn' | 'queryKey'
  >;
  render?: (props: ListControllerResult<ReferenceRecordType>) => ReactElement;
}

export interface ReferenceArrayFieldViewProps {
  children?: ReactNode;
  className?: string;
  empty?: ReactNode;
  error?: ReactNode;
  loading?: ReactNode;
  pagination?: ReactNode;
}
