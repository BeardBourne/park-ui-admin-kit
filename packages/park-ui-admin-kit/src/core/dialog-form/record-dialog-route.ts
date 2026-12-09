import {
  useBasename,
  useCreatePath,
  useLocation,
  useMatch,
  useResourceContext,
} from 'ra-core';

/** Which record dialog the URL asks for, by the sub-paths ra-core's `<Resource>` routes. */
export type RecordDialogRoute =
  | { kind: 'create' }
  | { kind: 'edit'; id: string }
  | { kind: 'show'; id: string }
  | { kind: 'none' };

const useListPath = (resource: string | undefined) =>
  useCreatePath()({ resource: useResourceContext({ resource }), type: 'list' });

/**
 * Whether the URL is the resource's list path followed by `subPath`. The list path includes the admin's `basename`;
 * react-router's `useMatch` matches it against the whole pathname, while ra-router-tanstack's strips the basename
 * first, so both forms are tried.
 */
const useListMatch = (
  resource: string | undefined,
  subPath: string,
  end: boolean
) => {
  const listPath = useListPath(resource);
  const basename = useBasename();
  const relative =
    basename !== '' && listPath.startsWith(basename)
      ? listPath.slice(basename.length)
      : listPath;
  const full = useMatch({ path: `${listPath}${subPath}`, end });
  const stripped = useMatch({ path: `${relative}${subPath}`, end });
  return full ?? stripped;
};

/**
 * Reads the resource's `create`, `:id` and `:id/show` sub-paths from the URL. `<Resource>` sends every sub-path it has
 * no view for to the list (`/*`), so a list can render route-driven dialogs on top of itself. The checks run in
 * `<Resource>`'s order: `create` wins over `:id`, and `:id/show` over `:id`.
 */
export const useRecordDialogRoute = (resource?: string): RecordDialogRoute => {
  const create = useListMatch(resource, '/create', false);
  const showId = useListMatch(resource, '/:id/show', false)?.params.id;
  const editId = useListMatch(resource, '/:id', false)?.params.id;
  return create !== null
    ? { kind: 'create' }
    : showId !== undefined
      ? { kind: 'show', id: showId }
      : editId !== undefined
        ? { kind: 'edit', id: editId }
        : { kind: 'none' };
};

const stepsKey = '_recordDialogStepsBackToList';

/**
 * How many history entries back the list is, as the link that opened the dialog recorded in the location state. The
 * state belongs to its history entry, so it also holds after a reload, when the entries before it are still there.
 *
 * @package
 */
export const stepsBackToList = ({ state }: { state?: unknown }) => {
  const steps: unknown =
    typeof state === 'object' && state !== null && stepsKey in state
      ? state[stepsKey]
      : undefined;
  return typeof steps === 'number' && Number.isInteger(steps) && steps > 0
    ? steps
    : undefined;
};

/**
 * Location state for a link to one of the resource's route-driven record dialogs. On the resource's list it records
 * that the list is one history entry back, and inside a dialog opened that way (e.g. show → edit) one entry further, so
 * that closing the dialog steps back to the list. Elsewhere it is `undefined`, and closing replaces the dialog's entry
 * with the list. Spread it into the state of a custom link: `state={{ ...useRecordDialogLinkState() }}`.
 */
export const useRecordDialogLinkState = (resource?: string) => {
  const location = useLocation();
  const onList = useListMatch(resource, '', true) !== null;
  const inDialog = useRecordDialogRoute(resource).kind !== 'none';
  const steps = onList ? 0 : inDialog ? stepsBackToList(location) : undefined;
  return steps === undefined ? undefined : { [stepsKey]: steps + 1 };
};
