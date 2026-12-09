import { useQueryClient } from '@tanstack/react-query';
import {
  type Identifier,
  type RaRecord,
  useGetList,
  useRecordContext,
  useResourceContext,
} from 'ra-core';
import { useEffect } from 'react';
import { z } from 'zod';
import {
  defaultHistoryResource,
  type Revision,
  revisionSchema,
} from './revision';

export interface UseRecordRevisionsOptions {
  historyResource?: string;
  /** Defaults to the resource context. */
  resource?: string;
  /** Defaults to the record context's id. */
  recordId?: Identifier;
  record?: RaRecord;
  /** The most revisions fetched, newest first. Defaults to 100. */
  limit?: number;
}

export interface UseRecordRevisionsResult {
  /** Newest first. Records of the history resource that are not revisions are left out. */
  revisions: Array<Revision>;
  isPending: boolean;
  error: Error | null;
  total: number | undefined;
}

// react-admin's mutation hooks call the mutation with `{ resource, ...params }`.
const mutationVariablesSchema = z.looseObject({ resource: z.string() });

const isMutationOf = (
  resources: ReadonlyArray<string | undefined>,
  variables: unknown
) => {
  const mutated = mutationVariablesSchema.safeParse(variables).data?.resource;
  return mutated !== undefined && resources.includes(mutated);
};

const parseRevisions = (records: ReadonlyArray<unknown>) =>
  records.flatMap((record) => {
    const parsed = revisionSchema.safeParse(record);
    return parsed.success ? [parsed.data] : [];
  });

/**
 * The revisions of a record, newest first: the history resource's records filtered by `resource` and `recordId`,
 * sorted by `date`. Refetched after every successful mutation of the resource or of the history resource, since a
 * save writes its revision through a request of its own that react-admin knows nothing about. An undoable mutation
 * succeeds, and so refetches, once its undo window has closed.
 */
export const useRecordRevisions = (
  options: UseRecordRevisionsOptions = {}
): UseRecordRevisionsResult => {
  const {
    historyResource = defaultHistoryResource,
    recordId: recordIdProp,
    limit = 100,
  } = options;
  const resource = useResourceContext(options);
  const record = useRecordContext(options);
  const recordId = recordIdProp ?? record?.id;
  const queryClient = useQueryClient();

  const { data, total, isPending, error } = useGetList(
    historyResource,
    {
      filter: { resource, recordId },
      sort: { field: 'date', order: 'DESC' },
      pagination: { page: 1, perPage: limit },
    },
    { enabled: resource !== undefined && recordId !== undefined }
  );

  useEffect(
    () =>
      queryClient.getMutationCache().subscribe((event) => {
        if (
          event.type === 'updated' &&
          event.action.type === 'success' &&
          isMutationOf(
            [resource, historyResource],
            event.mutation.state.variables
          )
        ) {
          queryClient
            .invalidateQueries({ queryKey: [historyResource, 'getList'] })
            .catch(reportError);
        }
      }),
    [queryClient, resource, historyResource]
  );

  return { revisions: parseRevisions(data ?? []), isPending, error, total };
};
