import { noop } from 'es-toolkit';
import {
  type RaRecord,
  useNotify,
  useRecordContext,
  useRefresh,
  useUpdate,
} from 'ra-core';
import { planRestore, type RestorePlanOptions } from './plan-restore';
import { type Revision, revisionMessageMetaKey } from './revision';

export interface UseRestoreRevisionOptions extends RestorePlanOptions {
  /** The record as it is now. Defaults to the record context. */
  record?: RaRecord;
}

export interface RestoreRevisionOptions {
  /** Change message for the revision the restore itself writes. */
  message?: string;
}

const errorMessage = (error: unknown) =>
  typeof error === 'string'
    ? error
    : error instanceof Error && error.message !== ''
      ? error.message
      : 'ra.notification.http_error';

/**
 * Overwrite a record with the data of one of its revisions, then notify and refresh. Waits for the server
 * (pessimistic): an undo would have to restore a restore. `plan(revision)` tells what `restore(revision)` will write
 * and change (see `planRestore`), so a confirmation can preview it.
 */
export const useRestoreRevision = (options: UseRestoreRevisionOptions = {}) => {
  const recordContext = useRecordContext(options);
  const notify = useNotify();
  const refresh = useRefresh();
  const [update, { isPending }] = useUpdate(undefined, undefined, {
    mutationMode: 'pessimistic',
  });

  const currentOf = (revision: Revision) =>
    recordContext?.id === revision.recordId ? recordContext : undefined;

  const plan = (revision: Revision) =>
    planRestore(currentOf(revision), revision, options);

  const restore = (
    revision: Revision,
    { message }: RestoreRevisionOptions = {}
  ): void => {
    const current = currentOf(revision);
    update(
      revision.resource,
      {
        id: revision.recordId,
        data: planRestore(current, revision, options).data,
        previousData: current,
        meta:
          message === undefined
            ? undefined
            : { [revisionMessageMetaKey]: message },
      },
      {
        onSuccess: () => {
          notify('ra_park_ui.history.restored', {
            type: 'info',
            messageArgs: { _: 'Version restored' },
          });
          refresh();
        },
        onError: (error) => {
          notify(errorMessage(error), { type: 'error' });
        },
      }
      // onError has told the user already.
    ).catch(noop);
  };

  return { restore, plan, isPending };
};
