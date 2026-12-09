import type { DataProvider, UserIdentity } from 'ra-core';
import { z } from 'zod';
import {
  defaultHistoryResource,
  identifierSchema,
  type RevisionDraft,
  revisionMessageMetaKey,
} from './revision';

export interface RecordHistoryOptions {
  /** Where revisions are written. Defaults to `revisions`. */
  historyResource?: string;
  /** Resources to keep a history of. Defaults to every resource but the history resource itself. */
  resources?: ReadonlyArray<string>;
  /** Who made the change, e.g. `authProvider.getIdentity`. */
  getIdentity?: () => Promise<UserIdentity | null | undefined>;
  /** Clock for the revision date; tests pin it. */
  now?: () => Date;
  /**
   * Called when writing a revision fails. The mutation itself has succeeded by then and still resolves.
   * Defaults to `reportError`.
   */
  onRevisionError?: (error: unknown) => void;
}

type Author = Pick<RevisionDraft, 'authorId' | 'authorName'>;

const metaSchema = z.looseObject({
  [revisionMessageMetaKey]: z.string().optional(),
});

const messageOf = (meta: unknown): Pick<RevisionDraft, 'message'> => {
  const message = metaSchema.safeParse(meta).data?.[revisionMessageMetaKey];
  return message === undefined || message === '' ? {} : { message };
};

const authorOf = (identity: UserIdentity | null | undefined): Author =>
  identity === null || identity === undefined
    ? {}
    : {
        authorId: identity.id,
        ...(typeof identity.fullName === 'string'
          ? { authorName: identity.fullName }
          : {}),
      };

const snapshotSchema = z.looseObject({ id: identifierSchema });

/**
 * Wrap a dataProvider so every `create`, `update` and `delete` of a tracked resource also writes a revision: a full
 * snapshot of the record, with the author from `getIdentity` and the change message from the mutation's `meta`.
 *
 * Client-side history is best-effort. A revision is written after the change succeeds, as a second request, so a
 * closed tab or a failed request loses it, and any client can write any revision. Apps that need an audit trail
 * should have the server write revisions in the same transaction as the change, and leave this out.
 * `updateMany` and `deleteMany` write no revisions.
 */
export const withRecordHistory = (
  dataProvider: DataProvider,
  {
    historyResource = defaultHistoryResource,
    resources,
    getIdentity,
    now = () => new Date(),
    onRevisionError = reportError,
  }: RecordHistoryOptions = {}
): DataProvider => {
  const isTracked = (resource: string) =>
    resource !== historyResource && (resources?.includes(resource) ?? true);

  const currentAuthor = (): Promise<Author> =>
    getIdentity === undefined
      ? Promise.resolve({})
      : getIdentity().then(authorOf, () => ({}));

  const writeRevision = (
    resource: string,
    action: RevisionDraft['action'],
    record: unknown,
    meta: unknown
  ): Promise<void> =>
    isTracked(resource)
      ? currentAuthor()
          .then((author) => {
            const snapshot = snapshotSchema.parse(record);
            const draft: RevisionDraft = {
              resource,
              recordId: snapshot.id,
              date: now().toISOString(),
              action,
              ...author,
              ...messageOf(meta),
              data: snapshot,
            };
            return dataProvider.create(historyResource, { data: draft });
          })
          .then(() => undefined, onRevisionError)
      : Promise.resolve();

  return {
    ...dataProvider,
    create: (resource, params) =>
      dataProvider
        .create(resource, params)
        .then((result) =>
          writeRevision(resource, 'create', result.data, params.meta).then(
            () => result
          )
        ),
    update: (resource, params) =>
      dataProvider
        .update(resource, params)
        .then((result) =>
          writeRevision(resource, 'update', result.data, params.meta).then(
            () => result
          )
        ),
    delete: (resource, params) =>
      dataProvider
        .delete(resource, params)
        .then((result) =>
          writeRevision(
            resource,
            'delete',
            params.previousData ?? result.data,
            params.meta
          ).then(() => result)
        ),
  };
};
