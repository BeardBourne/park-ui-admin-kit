import { noop } from 'es-toolkit';
import {
  type UseMutationResult,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  type DataProvider,
  type RaRecord,
  useDataProvider,
  useNotify,
  useRecordContext,
  useRefresh,
  useResourceContext,
} from 'ra-core';
import { useState } from 'react';

export interface RecordActionArgs<
  RecordType extends RaRecord,
  TDataProvider extends DataProvider,
> {
  record: RecordType;
  dataProvider: TDataProvider;
}

/**
 * What to reload once the action succeeds: the queries of the resource (`[resource, …]`, every list, record and
 * reference of it), every query of the app (ra-core's `useRefresh`), or nothing.
 */
export type RecordActionRefresh = 'resource' | 'all' | false;

export interface UseRecordActionOptions<
  RecordType extends RaRecord,
  Result,
  TDataProvider extends DataProvider,
> {
  /** The call: any data provider method, custom ones included, or any other client. */
  action: (
    args: RecordActionArgs<RecordType, TDataProvider>
  ) => Promise<Result>;
  /** Defaults to the record context. `start(record)` overrides both. */
  record?: RecordType;
  /** Defaults to the resource context. Only used by `refresh: 'resource'`. */
  resource?: string;
  /** Ask before running: `start` goes to `confirming`, and `confirm` runs. Default true. */
  confirm?: boolean;
  /** Default `'resource'`. */
  refresh?: RecordActionRefresh;
  /** Notified (`info`) on success. None by default. */
  successMessage?: string;
  onSuccess?: (result: Result, record: RecordType) => void;
  /** Replaces the default error notification. */
  onError?: (error: unknown, record: RecordType) => void;
}

export type RecordActionState<RecordType extends RaRecord, Result> =
  | { status: 'idle' }
  | { status: 'confirming'; record: RecordType }
  | { status: 'pending'; record: RecordType }
  | { status: 'done'; record: RecordType; result: Result }
  | { status: 'error'; record: RecordType; error: unknown };

export interface UseRecordActionResult<RecordType extends RaRecord, Result> {
  state: RecordActionState<RecordType, Result>;
  /** The record `start()` uses: the `record` option or the record context. */
  record: RecordType | undefined;
  /** Asks for confirmation, or runs at once with `confirm: false`. Does nothing while pending or without a record. */
  start: (record?: RecordType) => void;
  /** Runs the action on the record being confirmed. */
  confirm: () => void;
  /** Back to `idle`, dropping the result. Does nothing while pending: the call can't be taken back. */
  close: () => void;
}

const errorMessage = (error: unknown) =>
  typeof error === 'string'
    ? error
    : error instanceof Error && error.message !== ''
      ? error.message
      : 'ra.notification.http_error';

const stateOf = <RecordType extends RaRecord, Result>(
  mutation: UseMutationResult<Result, unknown, RecordType>,
  confirming: RecordType | undefined
): RecordActionState<RecordType, Result> => {
  switch (mutation.status) {
    case 'idle':
      return confirming === undefined
        ? { status: 'idle' }
        : { status: 'confirming', record: confirming };
    case 'pending':
      return { status: 'pending', record: mutation.variables };
    case 'success':
      return {
        status: 'done',
        record: mutation.variables,
        result: mutation.data,
      };
    case 'error':
      return {
        status: 'error',
        record: mutation.variables,
        error: mutation.error,
      };
    default:
      throw new Error(`Unknown mutation status: ${mutation satisfies never}`);
  }
};

const useRefreshAfterAction = (
  refresh: RecordActionRefresh,
  resource: string | undefined
) => {
  const queryClient = useQueryClient();
  const refreshAll = useRefresh();
  return (): void => {
    switch (refresh) {
      case 'resource':
        if (resource !== undefined) {
          // Refetch failures surface in the queries themselves.
          queryClient.invalidateQueries({ queryKey: [resource] }).catch(noop);
        }
        return;
      case 'all':
        refreshAll();
        return;
      case false:
        return;
      default:
        throw new Error(`Unknown refresh: ${refresh satisfies never}`);
    }
  };
};

/**
 * One action on one record that is not a CRUD call, e.g. "send the invoice again" or "issue a temporary password":
 * `idle` → `confirming` → `pending` → `done` (with the result) or `error`.
 *
 * The result lives only in this hook's state (the mutation is never cached) and `close` drops it, so a secret it
 * answers is gone once its dialog closes. Errors are notified unless `onError` is given. Calls through the
 * `dataProvider` argument go through ra-core's `useDataProvider`, so an auth error signs out as on any other call.
 *
 * To type a custom data provider method, name the provider type:
 * `useRecordAction<Customer, Issued, MyDataProvider>({ action: ({ record, dataProvider }) => dataProvider.issue(record.id) })`.
 */
export const useRecordAction = <
  RecordType extends RaRecord = RaRecord,
  Result = unknown,
  TDataProvider extends DataProvider = DataProvider,
>(
  options: UseRecordActionOptions<RecordType, Result, TDataProvider>
): UseRecordActionResult<RecordType, Result> => {
  const {
    action,
    confirm: confirmFirst = true,
    refresh = 'resource',
    successMessage,
    onSuccess,
    onError,
  } = options;
  const record = useRecordContext<RecordType>({ record: options.record });
  const resource = useResourceContext({ resource: options.resource });
  const dataProvider = useDataProvider<TDataProvider>();
  const notify = useNotify();
  const refreshAfterAction = useRefreshAfterAction(refresh, resource);
  const [confirming, setConfirming] = useState<RecordType | undefined>();

  const mutation = useMutation<Result, unknown, RecordType>({
    mutationFn: (target) => action({ record: target, dataProvider }),
    // Never kept once nothing observes it: the result may be a secret shown only once.
    gcTime: 0,
    onSuccess: (result, target) => {
      refreshAfterAction();
      if (successMessage !== undefined) {
        notify(successMessage, { type: 'info' });
      }
      onSuccess?.(result, target);
    },
    onError: (error, target) =>
      onError === undefined
        ? notify(errorMessage(error), { type: 'error' })
        : onError(error, target),
  });

  const start = (target: RecordType | undefined = record): void => {
    if (target === undefined || mutation.isPending) {
      return;
    }
    mutation.reset();
    if (confirmFirst) {
      setConfirming(target);
    } else {
      setConfirming(undefined);
      mutation.mutate(target);
    }
  };

  return {
    state: stateOf(mutation, confirming),
    record,
    start,
    confirm: () => {
      if (confirming !== undefined && !mutation.isPending) {
        mutation.mutate(confirming);
      }
    },
    close: () => {
      if (!mutation.isPending) {
        setConfirming(undefined);
        mutation.reset();
      }
    },
  };
};
