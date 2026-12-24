import {
  diffRecords,
  type RecordChange,
  type RecordPath,
} from '../../core';
import { css, cx } from 'park-ui-admin-kit/css';
import { isNil, isPrimitive } from 'es-toolkit';
import { FieldTitle, useResourceContext, useTranslate } from 'ra-core';
import { MoveRight } from 'lucide-react';
import type { ReactNode } from 'react';

const listClass = css({ display: 'flex', flexDirection: 'column', gap: '3' });
const labelClass = css({
  color: 'fg.muted',
  display: 'flex',
  flexWrap: 'wrap',
  fontSize: 'xs',
  fontWeight: 'medium',
  gap: '1',
});
const segmentClass = css({
  '&:not(:first-child)::before': { content: '"›"', marginInlineEnd: '1' },
});
const valuesClass = css({
  alignItems: 'baseline',
  display: 'flex',
  flexWrap: 'wrap',
  fontSize: 'sm',
  gap: '2',
  margin: '0',
});
const valueClass = css({
  borderRadius: 'l1',
  overflowWrap: 'anywhere',
  px: '1.5',
  py: '0.5',
  whiteSpace: 'pre-wrap',
});
const beforeClass = css({
  bg: 'red.subtle.bg',
  color: 'red.subtle.fg',
  textDecoration: 'line-through',
});
const afterClass = css({ bg: 'green.subtle.bg', color: 'green.subtle.fg' });
const emptyClass = css({ color: 'fg.muted', fontStyle: 'italic' });
const arrowClass = css({
  color: 'fg.muted',
  flexShrink: '0',
  h: '3.5',
  w: '3.5',
});
const noChangesClass = css({ color: 'fg.muted', fontSize: 'sm' });

const pathKey = (path: RecordPath) => path.join('.');

const formatValue = (
  value: unknown,
  translate: ReturnType<typeof useTranslate>
): string | null =>
  isNil(value)
    ? null
    : typeof value === 'string'
    ? value
    : typeof value === 'number' || typeof value === 'bigint'
      ? value.toLocaleString()
      : typeof value === 'boolean'
        ? translate(value ? 'ra.boolean.true' : 'ra.boolean.false')
        : value instanceof Date
          ? value.toLocaleString()
          : Array.isArray(value) && value.every((item) => isPrimitive(item))
            ? value.map(String).join(', ')
            : typeof value === 'object'
              ? JSON.stringify(value, null, 1)
              : typeof value === 'symbol'
                ? value.toString()
                : '';

function ChangedValue({
  value,
  className,
}: {
  value: ReactNode;
  className: string;
}) {
  const translate = useTranslate();
  return isNil(value) ? (
    <span className={cx(valueClass, emptyClass)}>
      {translate('ra_park_ui.history.empty_value', { _: 'empty' })}
    </span>
  ) : (
    <span className={cx(valueClass, className)}>{value}</span>
  );
}

/**
 * One line of a list of changes: what changed, with its old and its new value. It stands in a `<dl>`, for changes that
 * an app says in words of its own; `RecordChanges` makes the whole list from two versions of a record.
 */
export function ValueChange({ label, before, after }: ValueChangeProps) {
  const translate = useTranslate();
  return (
    <div>
      <dt className={labelClass}>{label}</dt>
      <dd className={valuesClass}>
        <ChangedValue value={before} className={beforeClass} />
        <MoveRight
          className={arrowClass}
          aria-label={translate('ra_park_ui.history.changed_to', {
            _: 'changed to',
          })}
        />
        <ChangedValue value={after} className={afterClass} />
      </dd>
    </div>
  );
}

export interface ValueChangeProps {
  label: ReactNode;
  /** `null` for no value. */
  before: ReactNode;
  /** `null` for no value. */
  after: ReactNode;
}

// A run of keys gets one label, the way an input with that dotted source is labelled (`resources.<name>.fields.<path>`);
// array items show their position between runs.
const labelEnds = (path: RecordPath) =>
  path.flatMap((segment, index) =>
    typeof segment === 'number' ||
    index === path.length - 1 ||
    typeof path[index + 1] === 'number'
      ? [path.slice(0, index + 1)]
      : []
  );

function PathLabel({
  path,
  resource,
}: {
  path: RecordPath;
  resource?: string;
}) {
  return labelEnds(path).map((prefix) => {
    const last = prefix.at(-1);
    return (
      <span key={pathKey(prefix)} className={segmentClass}>
        {typeof last === 'number' ? (
          `#${last + 1}`
        ) : (
          <FieldTitle source={pathKey(prefix)} resource={resource} />
        )}
      </span>
    );
  });
}

/**
 * Each change with its old and new value, labelled like the resource's fields.
 * @package
 */
export function RecordChangeList({
  changes,
  resource,
  className,
}: {
  changes: ReadonlyArray<RecordChange>;
  resource: string | undefined;
  className?: string;
}) {
  const translate = useTranslate();
  return changes.length === 0 ? (
    <p className={cx(noChangesClass, className)}>
      {translate('ra_park_ui.history.no_changes', { _: 'No differences.' })}
    </p>
  ) : (
    <dl className={cx(listClass, className)}>
      {changes.map((change) => (
        <ValueChange
          key={pathKey(change.path)}
          label={<PathLabel path={change.path} resource={resource} />}
          before={formatValue(change.before, translate)}
          after={formatValue(change.after, translate)}
        />
      ))}
    </dl>
  );
}

/** The fields that differ between two versions of a record, each with its old and new value. */
export function RecordChanges(props: RecordChangesProps) {
  const { before, after, className } = props;
  const resource = useResourceContext(props);
  return (
    <RecordChangeList
      changes={diffRecords(before, after)}
      resource={resource}
      className={className}
    />
  );
}

export interface RecordChangesProps {
  before: Readonly<Record<string, unknown>> | undefined;
  after: Readonly<Record<string, unknown>> | undefined;
  /** Where field labels are looked up. Defaults to the resource context. */
  resource?: string;
  className?: string;
}

const keptClass = css({ color: 'fg.muted', fontSize: 'sm' });
const keptFieldClass = css({
  fontWeight: 'medium',
  '&:not(:last-child)::after': { content: '", "', fontWeight: 'normal' },
});

/**
 * Names the fields a restore leaves as they are now (`RestorePlan.keptFields`); renders nothing when there are none.
 *
 * @package
 */
export function KeptFieldsNote({
  fields,
  resource,
}: {
  fields: ReadonlyArray<string>;
  resource: string;
}) {
  const translate = useTranslate();
  return fields.length === 0 ? null : (
    <p className={keptClass}>
      {translate('ra_park_ui.history.restore_kept', {
        _: 'Kept as they are now:',
      })}{' '}
      {fields.map((field) => (
        <span key={field} className={keptFieldClass}>
          <FieldTitle source={field} resource={resource} />
        </span>
      ))}
    </p>
  );
}
