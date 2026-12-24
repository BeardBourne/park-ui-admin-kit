import {
  diffRecords,
  planRestore,
  type RestorePlanOptions,
  type Revision,
  useRecordRevisions,
} from '../../core';
import { css, cx } from 'park-ui-admin-kit/css';
import { type RaRecord, useRecordContext, useTranslate } from 'ra-core';
import type { ReactNode } from 'react';
import { Skeleton } from '../ui/skeleton';
import { KeptFieldsNote, RecordChangeList } from './record-changes';
import { RestoreRevisionButton } from './restore-revision-button';
import { RevisionComparison, RevisionTimeline } from './revision-timeline';

const panelClass = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
  w: 'full',
});
const titleClass = css({ fontSize: 'lg', fontWeight: 'semibold' });
const mutedClass = css({ color: 'fg.muted', fontSize: 'sm' });
const skeletonClass = css({ h: '16' });

interface DifferencesProps {
  revision: Revision;
  current: RaRecord | undefined;
  resource: string;
}

function ChangesFromPrevious({
  revision,
  previous,
  resource,
}: Omit<DifferencesProps, 'current'> & { previous: Revision | undefined }) {
  return (
    <RecordChangeList
      changes={diffRecords(previous?.data, revision.data)}
      resource={resource}
    />
  );
}

// Fields a restore would keep are named apart rather than listed as differences, so this agrees with what restoring
// does.
function DifferencesFromNow({
  revision,
  current,
  resource,
  restoreOptions,
}: DifferencesProps & { restoreOptions: RestorePlanOptions }) {
  const { keptFields } = planRestore(current, revision, restoreOptions);
  return (
    <>
      <RecordChangeList
        changes={diffRecords(revision.data, current).filter(
          ({ path: [field] }) => !keptFields.some((kept) => kept === field)
        )}
        resource={resource}
      />
      <KeptFieldsNote fields={keptFields} resource={resource} />
    </>
  );
}

/**
 * The revisions of the current record as a timeline, newest first: when, who and why. Opening one shows what it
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
    <RevisionTimeline
      revisions={revisions}
      renderDetails={(revision, previous) => (
        <>
          <RevisionComparison hasCurrent={record !== undefined}>
            {(target) =>
              target === 'previous' ? (
                <ChangesFromPrevious
                  revision={revision}
                  previous={previous}
                  resource={revision.resource}
                />
              ) : (
                <DifferencesFromNow
                  revision={revision}
                  current={record}
                  resource={revision.resource}
                  restoreOptions={{ missingFields, omitFields }}
                />
              )
            }
          </RevisionComparison>
          <div>
            <RestoreRevisionButton
              revision={revision}
              missingFields={missingFields}
              omitFields={omitFields}
            />
          </div>
        </>
      )}
    />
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
