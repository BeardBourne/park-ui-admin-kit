import {
  diffRecords,
  planRestore,
  type RestorePlanOptions,
  type Revision,
  useRecordRevisions,
} from '../../core';
import { css, cx } from 'park-ui-admin-kit/css';
import {
  type Identifier,
  type RaRecord,
  useRecordContext,
  useTranslate,
} from 'ra-core';
import { type ReactNode, useState } from 'react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Skeleton } from '../ui/skeleton';
import { DateField } from './date-field';
import { KeptFieldsNote, RecordChangeList } from './record-changes';
import { RestoreRevisionButton } from './restore-revision-button';

const panelClass = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
  w: 'full',
});
const titleClass = css({ fontSize: 'lg', fontWeight: 'semibold' });
const mutedClass = css({ color: 'fg.muted', fontSize: 'sm' });
const timelineClass = css({
  borderColor: 'border',
  borderInlineStartWidth: '2px',
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
  listStyle: 'none',
  marginInlineStart: '1.5',
  paddingInlineStart: '3',
});
const itemClass = css({
  position: 'relative',
  _before: {
    bg: 'gray.solid.bg',
    borderRadius: 'full',
    content: '""',
    h: '2.5',
    insetInlineStart: '-4.5',
    position: 'absolute',
    top: '3',
    w: '2.5',
  },
});
const entryClass = css({
  borderRadius: 'l2',
  cursor: 'pointer',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5',
  px: '2',
  py: '1.5',
  textAlign: 'start',
  w: 'full',
  _hover: { bg: 'gray.surface.bg.hover' },
  _pressed: { bg: 'gray.subtle.bg' },
  _focusVisible: { outline: '2px solid', outlineColor: 'colorPalette.solid' },
});
const entryHeadClass = css({
  alignItems: 'center',
  display: 'flex',
  fontSize: 'sm',
  fontWeight: 'medium',
  gap: '2',
  justifyContent: 'space-between',
});
const messageClass = css({ fontSize: 'sm' });
const detailsClass = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
  px: '2',
  py: '3',
});
const compareClass = css({
  alignItems: 'center',
  display: 'flex',
  flexWrap: 'wrap',
  gap: '1',
});
const skeletonClass = css({ h: '16' });

type Comparison = 'previous' | 'current';

function ActionBadge({ action }: { action: Revision['action'] }) {
  const translate = useTranslate();
  switch (action) {
    case 'create':
      return (
        <Badge size="sm" colorPalette="green">
          {translate('ra_park_ui.history.action.create', { _: 'Created' })}
        </Badge>
      );
    case 'update':
      return (
        <Badge size="sm" colorPalette="gray">
          {translate('ra_park_ui.history.action.update', { _: 'Updated' })}
        </Badge>
      );
    case 'delete':
      return (
        <Badge size="sm" colorPalette="red">
          {translate('ra_park_ui.history.action.delete', { _: 'Deleted' })}
        </Badge>
      );
    case undefined:
      return null;
    default:
      throw new Error(`Unknown revision action: ${action satisfies never}`);
  }
}

function RevisionDetails({
  revision,
  previous,
  current,
  resource,
  restoreOptions,
}: {
  revision: Revision;
  previous: Revision | undefined;
  current: RaRecord | undefined;
  resource: string;
  restoreOptions: RestorePlanOptions;
}) {
  const translate = useTranslate();
  const [comparison, setComparison] = useState<Comparison>('previous');
  // Against the current record, fields a restore would keep are named apart rather than listed as differences, so
  // this view agrees with what restoring does.
  const keptFields =
    comparison === 'current' && current !== undefined
      ? planRestore(current, revision, restoreOptions).keptFields
      : [];
  const changes = (
    comparison === 'previous'
      ? diffRecords(previous?.data, revision.data)
      : diffRecords(revision.data, current)
  ).filter(({ path: [field] }) => !keptFields.some((kept) => kept === field));

  return (
    <div className={detailsClass}>
      <div className={compareClass}>
        <span className={mutedClass}>
          {translate('ra_park_ui.history.compare_with', { _: 'Compare with' })}
        </span>
        <Button
          size="xs"
          variant={comparison === 'previous' ? 'subtle' : 'plain'}
          colorPalette="gray"
          aria-pressed={comparison === 'previous'}
          onClick={() => setComparison('previous')}
        >
          {translate('ra_park_ui.history.compare_previous', { _: 'Previous' })}
        </Button>
        <Button
          size="xs"
          variant={comparison === 'current' ? 'subtle' : 'plain'}
          colorPalette="gray"
          aria-pressed={comparison === 'current'}
          disabled={current === undefined}
          onClick={() => setComparison('current')}
        >
          {translate('ra_park_ui.history.compare_current', { _: 'Current' })}
        </Button>
      </div>
      <RecordChangeList changes={changes} resource={resource} />
      <KeptFieldsNote fields={keptFields} resource={resource} />
      <div>
        <RestoreRevisionButton revision={revision} {...restoreOptions} />
      </div>
    </div>
  );
}

/**
 * The revisions of the current record as a timeline, newest first: when, who and why. Selecting one shows what it
 * changed, or how it differs from the record now, and offers to restore it (`missingFields` and `omitFields` go to
 * `useRestoreRevision`). Made to sit beside an edit or show view, or in `RecordHistoryButton`'s drawer.
 */
export function RecordHistory(props: RecordHistoryProps) {
  const {
    historyResource,
    resource,
    limit,
    title,
    missingFields,
    omitFields,
    className,
  } = props;
  const record = useRecordContext(props);
  const translate = useTranslate();
  const { revisions, isPending, error } = useRecordRevisions({
    historyResource,
    resource,
    record,
    limit,
  });
  const [selectedId, setSelectedId] = useState<Identifier>();

  const body = isPending ? (
    <Skeleton className={skeletonClass} />
  ) : error !== null ? (
    <p className={mutedClass}>
      {translate('ra.notification.http_error', {
        _: 'Server communication error',
      })}
    </p>
  ) : revisions.length === 0 ? (
    <p className={mutedClass}>
      {translate('ra_park_ui.history.empty', { _: 'No history yet.' })}
    </p>
  ) : (
    <ol className={timelineClass}>
      {revisions.map((revision, index) => (
        <li key={revision.id} className={itemClass}>
          <button
            type="button"
            className={entryClass}
            aria-pressed={revision.id === selectedId}
            onClick={() =>
              setSelectedId(
                revision.id === selectedId ? undefined : revision.id
              )
            }
          >
            <span className={entryHeadClass}>
              <DateField record={revision} source="date" showTime />
              <ActionBadge action={revision.action} />
            </span>
            <span className={mutedClass}>
              {revision.authorName ??
                (revision.authorId === undefined
                  ? translate('ra_park_ui.history.unknown_author', {
                      _: 'Unknown author',
                    })
                  : String(revision.authorId))}
            </span>
            {revision.message !== undefined && (
              <span className={messageClass}>{revision.message}</span>
            )}
          </button>
          {revision.id === selectedId && (
            <RevisionDetails
              revision={revision}
              previous={revisions[index + 1]}
              current={record}
              resource={revision.resource}
              restoreOptions={{ missingFields, omitFields }}
            />
          )}
        </li>
      ))}
    </ol>
  );

  return (
    <section
      className={cx(panelClass, className)}
      aria-label={translate('ra_park_ui.history.title', { _: 'History' })}
    >
      {title !== false && (
        <h3 className={titleClass}>
          {title ?? translate('ra_park_ui.history.title', { _: 'History' })}
        </h3>
      )}
      {body}
    </section>
  );
}

export interface RecordHistoryProps extends RestorePlanOptions {
  /** Where revisions are read from. Defaults to `revisions`. */
  historyResource?: string;
  /** Defaults to the resource context. */
  resource?: string;
  /** Defaults to the record context. */
  record?: RaRecord;
  /** The most revisions shown. */
  limit?: number;
  /** Heading above the timeline; `false` for none. */
  title?: ReactNode | false;
  className?: string;
}
