import type { RouterLocation, RouterTo } from 'ra-core';

const keyOf = (pair: string) => {
  const [key = ''] = pair.split('=', 1);
  return decodeURIComponent(key.replaceAll('+', ' '));
};

const pairsOf = (search: string) =>
  search
    .replace(/^\?/, '')
    .split('&')
    .filter((pair) => pair !== '');

/** The value of `param` in a query string (`?a=1&b=2`), if any. */
export const searchParamOf = (search: string, param: string) =>
  new URLSearchParams(search).get(param) ?? undefined;

/**
 * The query string with `param` set to `value` and the rest kept as written: routers such as TanStack Router encode
 * their own values, which a round trip through `URLSearchParams` would re-encode.
 */
export const withSearchParam = (search: string, param: string, value: string) =>
  `?${[
    ...pairsOf(search).filter((pair) => keyOf(pair) !== param),
    `${encodeURIComponent(param)}=${encodeURIComponent(value)}`,
  ].join('&')}`;

/** The query string without `param`, the rest kept as written (`''` when nothing is left). */
export const withoutSearchParam = (search: string, param: string) => {
  const rest = pairsOf(search).filter((pair) => keyOf(pair) !== param);
  return rest.length === 0 ? '' : `?${rest.join('&')}`;
};

const keptIn = (search: string, param: string, value: string) =>
  searchParamOf(search, param) === undefined
    ? withSearchParam(search, param, value)
    : search;

/** A string target (`/posts?page=2#top`) with `param` added unless it names one. */
const keptInPath = (to: string, param: string, value: string) => {
  const [, path = '', search = '', hash = ''] =
    /^([^?#]*)(\?[^#]*)?(#.*)?$/.exec(to) ?? [];
  return `${path}${keptIn(search, param, value)}${hash}`;
};

/**
 * A navigation target with `param` kept: react-admin's links and redirects name a path, or replace the whole query
 * string (a list's sort and filters), so a parameter that must stay in the URL is added back unless the target sets
 * it itself.
 */
export const keepSearchParam = (
  to: RouterTo,
  param: string,
  value: string
): string | Partial<RouterLocation> =>
  typeof to === 'string'
    ? keptInPath(to, param, value)
    : { ...to, search: keptIn(to.search ?? '', param, value) };
