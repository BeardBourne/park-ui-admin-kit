/**
 * Vite `resolve.alias` entries that point the kit's styled-system imports (`park-ui-admin-kit/css`, `/jsx`,
 * `/patterns`, `/recipes`, `/tokens`) at your own Panda output, so the kit's class names and default variants come
 * from your recipes. Only needed with your own Park UI recipes; on the stock preset the kit's bundled output matches.
 *
 * ```ts
 * resolve: { alias: raParkUiViteAlias(fileURLToPath(new URL('./styled-system', import.meta.url))) },
 * ```
 */
export const raParkUiViteAlias = (
  styledSystemDir: string,
  { extension = 'mjs' }: { extension?: 'js' | 'mjs' } = {}
) => [
  {
    find: /^park-ui-admin-kit\/(css|jsx|patterns|recipes|tokens)$/,
    replacement: `${styledSystemDir}/$1/index.${extension}`,
  },
];
