import { isNil } from 'es-toolkit';
// lodash `get` reads a dotted path, which es-toolkit's root barrel has no equivalent for.
import { get } from 'es-toolkit/compat';
import { valueToString } from './valueToString';

/**
 * The value at `path` in `from` as text, or `fallback` when there is none. sak's image and file fields read
 * `title` / `src` this way: a field name, or a fixed text when the record has no such field.
 */
export const readPathString = (
  from: unknown,
  path: string | undefined,
  fallback: string | undefined
) => {
  const value: unknown = path === undefined ? undefined : get(from, path);
  return isNil(value) ? fallback : valueToString(value);
};
