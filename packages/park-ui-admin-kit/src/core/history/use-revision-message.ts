import { isPlainObject, omit } from 'es-toolkit';
import { useRegisterMutationMiddleware } from 'ra-core';
import { revisionMessageMetaKey } from './revision';

interface SaveParams {
  data: Record<string, unknown>;
  meta?: unknown;
}

type SaveMutation = (resource: string, params: SaveParams) => unknown;

/**
 * Let a form attach a change message to the revision its save writes. Call it inside the form (it needs the save
 * context of `EditBase` / `CreateBase`) and render a text input for `source`: on save, the input's value leaves the
 * record data and travels in the mutation's `meta`, where `withRecordHistory` picks it up.
 */
export const useRevisionMessage = ({
  source = 'revisionMessage',
}: { source?: string } = {}) => {
  useRegisterMutationMiddleware<SaveMutation>(
    (resource, { data, meta, ...params }, next) => {
      const message = data[source];
      return next(resource, {
        ...params,
        data: omit(data, [source]),
        meta:
          typeof message === 'string' && message !== ''
            ? {
                ...(isPlainObject(meta) ? meta : {}),
                [revisionMessageMetaKey]: message,
              }
            : meta,
      });
    }
  );
  return { source };
};
