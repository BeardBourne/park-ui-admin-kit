import { css, cx } from 'park-ui-admin-kit/css';
import { ChevronDown } from 'lucide-react';
import { type Identifier, useTranslate } from 'ra-core';
import { type ComponentProps, type ReactNode, useId, useState } from 'react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { DateField, type DateFieldProps } from './date-field';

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
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5',
  px: '2',
  py: '1.5',
  textAlign: 'start',
  w: 'full',
});
const openableClass = css({
  cursor: 'pointer',
  _hover: { bg: 'gray.surface.bg.hover' },
  _expanded: { bg: 'gray.subtle.bg' },
  _focusVisible: { outline: '2px solid', outlineColor: 'colorPalette.solid.bg' },
});
const entryHeadClass = css({
  alignItems: 'center',
  display: 'flex',
  fontSize: 'sm',
  fontWeight: 'medium',
  gap: '2',
  justifyContent: 'space-between',
});
const entryEndClass = css({
  alignItems: 'center',
  display: 'flex',
  gap: '2',
  marginInlineStart: 'auto',
});
const chevronClass = css({
  color: 'fg.muted',
  flexShrink: '0',
  h: '4',
  transition: 'transform 0.2s',
  w: '4',
  '[aria-expanded=true] &': { transform: 'rotate(180deg)' },
});
const mutedClass = css({ color: 'fg.muted', fontSize: 'sm' });
const messageClass = css({ fontSize: 'sm', overflowWrap: 'anywhere' });
const summaryClass = css({ fontSize: 'sm', pb: '1.5', px: '2' });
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

/** What the timeline shows of one version. A `Revision` is one. */
export interface TimelineRevision {
  id: Identifier;
  /** Left out when it is not known. */
  date?: Date;
  /** What made this version: `create`, `update`, `delete` or a kind of the app's own. */
  action?: string;
  authorId?: Identifier;
  authorName?: string;
  /** Why it was made, in its author's words. */
  message?: ReactNode;
}

function ActionBadge({ action }: { action: string }) {
  const translate = useTranslate();
  const name = translate(`ra_park_ui.history.action.${action}`, { _: action });
  switch (action) {
    case 'create':
      return (
        <Badge size="sm" colorPalette="green">
          {name}
        </Badge>
      );
    case 'delete':
      return (
        <Badge size="sm" colorPalette="red">
          {name}
        </Badge>
      );
    default:
      return (
        <Badge size="sm" colorPalette="gray">
          {name}
        </Badge>
      );
  }
}

function Author({ authorId, authorName }: TimelineRevision) {
  const translate = useTranslate();
  return (
    <span className={mutedClass}>
      {authorName ??
        (authorId === undefined
          ? translate('ra_park_ui.history.unknown_author', {
              _: 'Unknown author',
            })
          : String(authorId))}
    </span>
  );
}

/**
 * Versions as a timeline: when each was made, by whom and why. An entry opens to show `renderDetails`, one at a time.
 * `RecordHistory` is made of this. Use it for versions that do not come from a history resource, or that say in words
 * of their own what changed.
 */
export function RevisionTimeline<T extends TimelineRevision>({
  revisions,
  renderDetails,
  renderSummary,
  renderAction = ({ action }) =>
    action === undefined ? null : <ActionBadge action={action} />,
  canOpen = () => true,
  locales,
  dateOptions,
  className,
  ...rest
}: RevisionTimelineProps<T>) {
  const [openId, setOpenId] = useState<Identifier>();
  const id = useId();
  // Where nobody is named, "unknown" beside every entry says nothing.
  const hasAuthors = revisions.some(
    ({ authorId, authorName }) =>
      authorId !== undefined || authorName !== undefined
  );

  return (
    <ol className={cx(timelineClass, className)} {...rest}>
      {revisions.map((revision, index) => {
        const { date, message } = revision;
        const previous = revisions[index + 1];
        const isOpenable = canOpen(revision);
        const isOpen = isOpenable && revision.id === openId;
        const detailsId = `${id}-${revision.id}`;
        const summary = isOpen ? null : renderSummary?.(revision, previous);
        const head = (
          <>
            <span className={entryHeadClass}>
              {date !== undefined && (
                <time dateTime={date.toISOString()}>
                  <DateField
                    record={{ date }}
                    source="date"
                    showTime
                    locales={locales}
                    options={dateOptions}
                  />
                </time>
              )}
              <span className={entryEndClass}>
                {renderAction(revision)}
                {isOpenable && (
                  <ChevronDown className={chevronClass} aria-hidden />
                )}
              </span>
            </span>
            {hasAuthors && <Author {...revision} />}
            {message !== undefined && (
              <span className={messageClass}>{message}</span>
            )}
          </>
        );
        return (
          <li key={revision.id} className={itemClass}>
            {isOpenable ? (
              <button
                type="button"
                className={cx(entryClass, openableClass)}
                aria-expanded={isOpen}
                aria-controls={isOpen ? detailsId : undefined}
                onClick={() => setOpenId(isOpen ? undefined : revision.id)}
              >
                {head}
              </button>
            ) : (
              <div className={entryClass}>{head}</div>
            )}
            {summary !== null && summary !== undefined && (
              <div className={summaryClass}>{summary}</div>
            )}
            {isOpen && (
              <div id={detailsId} className={detailsClass}>
                {renderDetails(revision, previous)}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export interface RevisionTimelineProps<T extends TimelineRevision> extends Omit<
  ComponentProps<'ol'>,
  'children'
> {
  /** Newest first. */
  revisions: ReadonlyArray<T>;
  /** An open entry, e.g. a `RevisionComparison` and a way to restore it. `previous` is the version before it. */
  renderDetails: (revision: T, previous: T | undefined) => ReactNode;
  /** Stands under an entry while it is closed, e.g. what changed in a few words. */
  renderSummary?: (revision: T, previous: T | undefined) => ReactNode;
  /** By default a badge with the message `ra_park_ui.history.action.<action>`. */
  renderAction?: (revision: T) => ReactNode;
  /** Whether an entry can be opened; one whose data is gone, for example, cannot. By default all of them. */
  canOpen?: (revision: T) => boolean;
  /** As `DateField`'s `locales`. */
  locales?: DateFieldProps['locales'];
  /** As `DateField`'s `options`. */
  dateOptions?: DateFieldProps['options'];
}

export type RevisionComparisonTarget = 'previous' | 'current';

/**
 * Lets the reader choose what a version is compared with: the version before it (what it changed) or the record as it
 * is now (how it differs).
 */
export function RevisionComparison({
  children,
  hasCurrent = true,
}: RevisionComparisonProps) {
  const translate = useTranslate();
  const labelId = useId();
  const [target, setTarget] = useState<RevisionComparisonTarget>('previous');
  return (
    <>
      <div role="group" aria-labelledby={labelId} className={compareClass}>
        <span id={labelId} className={mutedClass}>
          {translate('ra_park_ui.history.compare_with', { _: 'Compare with' })}
        </span>
        <Button
          size="sm"
          variant={target === 'previous' ? 'subtle' : 'plain'}
          colorPalette="gray"
          aria-pressed={target === 'previous'}
          onClick={() => setTarget('previous')}
        >
          {translate('ra_park_ui.history.compare_previous', { _: 'Previous' })}
        </Button>
        <Button
          size="sm"
          variant={target === 'current' ? 'subtle' : 'plain'}
          colorPalette="gray"
          aria-pressed={target === 'current'}
          disabled={!hasCurrent}
          onClick={() => setTarget('current')}
        >
          {translate('ra_park_ui.history.compare_current', { _: 'Current' })}
        </Button>
      </div>
      {children(target)}
    </>
  );
}

export interface RevisionComparisonProps {
  /** The differences from what is chosen. */
  children: (target: RevisionComparisonTarget) => ReactNode;
  /** `false` when there is no current record to compare with, e.g. because it was deleted. */
  hasCurrent?: boolean;
}
