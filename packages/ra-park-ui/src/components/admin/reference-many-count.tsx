// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import {
  type FilterPayload,
  LinkBase,
  type RaRecord,
  type SortPayload,
  useCreatePath,
  useRecordContext,
  useReferenceManyFieldController,
} from 'ra-core';
import type { MouseEvent } from 'react';

// useful to prevent click bubbling in a DataTable with rowClick
const stopPropagation = (e: MouseEvent<HTMLAnchorElement>) =>
  e.stopPropagation();

/**
 * Displays the count of related records that reference the current record.
 *
 * Calls dataProvider.getList() to compute the number of records in a related resource that have a foreign key
 * pointing to the current record. It can optionally link to a filtered list of those records.
 *
 * @example
 * <DataTable.Col label="Number of Books">
 *   <ReferenceManyCount reference="books" target="author_id" link />
 * </DataTable.Col>
 */
export function ReferenceManyCount<RecordType extends RaRecord = RaRecord>(
  props: ReferenceManyCountProps<RecordType>
) {
  const {
    reference,
    target,
    filter,
    sort,
    link,
    resource,
    source = 'id',
  } = props;
  const record = useRecordContext<RecordType>(props);
  const createPath = useCreatePath();

  const { isLoading, error, total } =
    useReferenceManyFieldController<RecordType>({
      filter,
      sort,
      page: 1,
      perPage: 1,
      record,
      reference,
      resource,
      source,
      target,
    });

  const body = isLoading ? '' : error ? 'error' : total;

  if (!link || record === undefined) {
    return <span>{body}</span>;
  }

  const targetValue: unknown = record[source];
  const search = `filter=${JSON.stringify({ ...filter, [target]: targetValue })}`;

  return (
    <LinkBase
      to={{
        pathname: createPath({ resource: reference, type: 'list' }),
        search,
      }}
      onClick={stopPropagation}
    >
      {body}
    </LinkBase>
  );
}

export interface ReferenceManyCountProps<
  RecordType extends RaRecord = RaRecord,
> {
  record?: RecordType;
  reference: string;
  resource?: string;
  target: string;
  source?: string;
  sort?: SortPayload;
  filter?: FilterPayload;
  link?: boolean;
  timeout?: number;
}
