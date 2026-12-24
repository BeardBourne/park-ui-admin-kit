/**
 * Described in `vite.d.ts`. JavaScript, unlike the rest of the kit: Node loads a Vite config, and it strips no types in
 * `node_modules`.
 *
 * @type {typeof import('./vite.d.ts').raParkUiViteAlias}
 */
export const raParkUiViteAlias = (
  styledSystemDir,
  { extension = 'mjs' } = {}
) => [
  {
    find: /^park-ui-admin-kit\/(css|jsx|patterns|recipes|tokens)$/,
    replacement: `${styledSystemDir}/$1/index.${extension}`,
  },
];
