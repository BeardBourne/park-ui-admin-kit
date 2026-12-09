import { difference, omit, pick, uniq } from 'es-toolkit';
import { diffRecords, type RecordChange } from './diff-records';
import type { Revision } from './revision';

export interface RestorePlanOptions {
  /**
   * Top-level fields the record has now but the revision lacks, usually because the schema gained them since.
   * `'keep'` (default) leaves their current values; `'clear'` sets them to `null`, which can lose data or break a
   * required field.
   */
  missingFields?: 'keep' | 'clear';
  /** Top-level fields never restored, e.g. `['updatedAt', 'updatedBy']`: they keep their current values. */
  omitFields?: ReadonlyArray<string>;
}

export interface RestorePlan {
  /** The full record the restore writes. */
  data: Record<string, unknown>;
  /** What the restore changes in the current record, as `diffRecords(current, data)` reports it. */
  changes: Array<RecordChange>;
  /** Top-level fields where the revision differs from the current record but the current value stays. */
  keptFields: Array<string>;
}

const nullValues = (fields: ReadonlyArray<string>) =>
  Object.fromEntries(fields.map((field) => [field, null] as const));

/**
 * What restoring a revision writes and changes, so a preview can show exactly what the restore will do. `id` is
 * never restored: the record keeps its own.
 */
export const planRestore = (
  current: Readonly<Record<string, unknown>> | undefined,
  revision: Revision,
  { missingFields = 'keep', omitFields = [] }: RestorePlanOptions = {}
): RestorePlan => {
  const currentData = current ?? {};
  const skipped = [...omitFields, 'id'];
  const missing = difference(Object.keys(currentData), [
    ...Object.keys(revision.data),
    ...skipped,
  ]);
  const data = {
    ...pick(currentData, omitFields),
    ...(missingFields === 'keep'
      ? pick(currentData, missing)
      : nullValues(missing)),
    ...omit(revision.data, skipped),
    id: revision.recordId,
  };
  return {
    data,
    changes: diffRecords(currentData, data),
    keptFields: uniq(
      diffRecords(omit(revision.data, ['id']), omit(data, ['id'])).flatMap(
        ({ path: [field] }) => (typeof field === 'string' ? [field] : [])
      )
    ),
  };
};
