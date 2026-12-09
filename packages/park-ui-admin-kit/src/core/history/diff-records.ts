import { isEqual, isNil, isPlainObject, range, union } from 'es-toolkit';

export type RecordPath = ReadonlyArray<string | number>;

export interface RecordChange {
  /** Keys from the record root down to the changed value; array items by index. */
  path: RecordPath;
  kind: 'added' | 'removed' | 'changed';
  before: unknown;
  after: unknown;
}

const isObjectArray = (value: unknown): value is ReadonlyArray<unknown> =>
  Array.isArray(value) && value.every((item) => isPlainObject(item));

const leafChange = (
  path: RecordPath,
  before: unknown,
  after: unknown
): RecordChange => ({
  path,
  kind: isNil(before) ? 'added' : isNil(after) ? 'removed' : 'changed',
  before,
  after,
});

const diffValues = (
  path: RecordPath,
  before: unknown,
  after: unknown
): Array<RecordChange> =>
  isEqual(before, after) || (isNil(before) && isNil(after))
    ? []
    : isPlainObject(before) && isPlainObject(after)
      ? union(Object.keys(before), Object.keys(after)).flatMap((key) =>
          diffValues([...path, key], before[key], after[key])
        )
      : isObjectArray(before) && isObjectArray(after)
        ? range(Math.max(before.length, after.length)).flatMap((index) =>
            diffValues([...path, index], before[index], after[index])
          )
        : [leafChange(path, before, after)];

/**
 * The values that differ between two versions of a record, in key order.
 *
 * Nested objects, and arrays of objects (such as the items of an `ArrayInput`), are compared key by key and item by
 * item, so a change deep inside reports only that value. Any other array (tags, ids) is one value: listing which
 * index moved would say less than showing the list before and after. `null` and `undefined` count as no value.
 */
export const diffRecords = (
  before: Readonly<Record<string, unknown>> | undefined,
  after: Readonly<Record<string, unknown>> | undefined
): Array<RecordChange> => diffValues([], before ?? {}, after ?? {});
