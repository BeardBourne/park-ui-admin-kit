// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import {
  ListContextProvider,
  type RaRecord,
  type UseFieldValueOptions,
  type UseListOptions,
  useFieldValue,
  useList,
} from 'ra-core';
import type { ReactNode } from 'react';

const emptyArray: Array<never> = [];

/**
 * Reads an array field value, puts it in a ListContext and renders its children.
 *
 * This field enables the use of list rendering components like SingleFieldList or DataTable to display array data.
 * To be used with RecordField or DataTable.Col components, or anywhere a RecordContext is available.
 *
 * @example
 * <RecordField source="tags">
 *   <ArrayField source="tags">
 *     <SingleFieldList>
 *       <BadgeField source="name" />
 *     </SingleFieldList>
 *   </ArrayField>
 * </RecordField>
 */
export function ArrayField<RecordType extends RaRecord = RaRecord>(
  props: ArrayFieldProps<RecordType>
) {
  const { children, resource, perPage, sort, filter } = props;
  const value: unknown = useFieldValue(props);
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- the items' shape is app-defined, as in sak
  const data: Array<RecordType> = Array.isArray(value) ? value : emptyArray;
  const listContext = useList({ data, resource, perPage, sort, filter });

  return (
    <ListContextProvider value={listContext}>{children}</ListContextProvider>
  );
}

export type ArrayFieldProps<
  RecordType extends RaRecord = RaRecord,
  ErrorType = Error,
> = UseListOptions<RecordType, ErrorType> &
  UseFieldValueOptions<RecordType> & { children?: ReactNode };
