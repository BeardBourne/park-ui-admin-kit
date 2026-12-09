import { isEmptyObject, isNil } from 'es-toolkit';
import type { ListControllerResult } from 'ra-core';

/**
 * Whether a loaded list has no records and no filter narrowed it. With partial pagination `total` is undefined, so
 * an empty first and last page with no filters counts as empty too.
 */
export const isEmptyList = ({
  total,
  hasPreviousPage,
  hasNextPage,
  data,
  filterValues,
}: Pick<
  ListControllerResult,
  'total' | 'hasPreviousPage' | 'hasNextPage' | 'data' | 'filterValues'
>) =>
  total === 0 ||
  (isNil(total) &&
    hasPreviousPage === false &&
    hasNextPage === false &&
    data?.length === 0 &&
    isEmptyObject(filterValues));
