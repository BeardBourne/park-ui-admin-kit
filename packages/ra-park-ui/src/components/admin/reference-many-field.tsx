// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import {
  type ListControllerResult,
  type RaRecord,
  ReferenceManyFieldBase,
  type UseReferenceManyFieldControllerParams,
  useListContext,
} from 'ra-core';
import type { ReactNode } from 'react';
import { isEmptyList } from '../../lib/isEmptyList';

function ReferenceManyFieldView<
  ReferenceRecordType extends RaRecord = RaRecord,
>(props: ReferenceManyFieldViewProps<ReferenceRecordType>) {
  const {
    children,
    empty,
    error: errorElement,
    loading,
    pagination,
    render,
  } = props;
  const listContext = useListContext<ReferenceRecordType>();
  const { isPending, error } = listContext;

  if (isPending && loading !== false) {
    return loading;
  }
  if (error && errorElement !== false) {
    return errorElement;
  }
  if (isEmptyList(listContext) && empty !== false) {
    return empty;
  }

  return (
    <>
      {render?.(listContext)}
      {children}
      {pagination}
    </>
  );
}

/**
 * Displays multiple related records that reference the current record via a foreign key.
 *
 * It provides a ListContext to its children, enabling list rendering with DataTable or custom components.
 *
 * @example
 * <RecordField label="Books">
 *   <ReferenceManyField reference="books" target="author_id">
 *     <DataTable>
 *       <DataTable.Col source="title" />
 *       <DataTable.Col source="published_at" field={DateField} />
 *     </DataTable>
 *   </ReferenceManyField>
 * </RecordField>
 */
export function ReferenceManyField<
  RecordType extends RaRecord = RaRecord,
  ReferenceRecordType extends RaRecord = RaRecord,
>(props: ReferenceManyFieldProps<RecordType, ReferenceRecordType>) {
  const { children, empty, error, loading, pagination, render, ...rest } =
    props;

  return (
    <ReferenceManyFieldBase {...rest}>
      <ReferenceManyFieldView<ReferenceRecordType>
        empty={empty}
        error={error}
        loading={loading}
        pagination={pagination}
        render={render}
      >
        {children}
      </ReferenceManyFieldView>
    </ReferenceManyFieldBase>
  );
}

export interface ReferenceManyFieldProps<
  RecordType extends RaRecord = RaRecord,
  ReferenceRecordType extends RaRecord = RaRecord,
>
  extends
    UseReferenceManyFieldControllerParams<RecordType, ReferenceRecordType>,
    ReferenceManyFieldViewProps<ReferenceRecordType> {}

export interface ReferenceManyFieldViewProps<
  ReferenceRecordType extends RaRecord = RaRecord,
> {
  children?: ReactNode;
  empty?: ReactNode;
  error?: ReactNode;
  loading?: ReactNode;
  pagination?: ReactNode;
  render?: (props: ListControllerResult<ReferenceRecordType>) => ReactNode;
}
