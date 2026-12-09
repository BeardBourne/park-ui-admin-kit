import { type Config, definePreset } from '@pandacss/dev';
import { mapValues } from 'es-toolkit';
import {
  raParkUiPreset,
  stockParkUiPlugin,
  stockParkUiPreset,
} from './preset';
import { raParkUiUsedStaticCss } from './recipe-usage';
import { slotRecipes } from './recipes';

type StaticCss = NonNullable<Config['staticCss']>;
type RecipeRules = Exclude<NonNullable<StaticCss['recipes']>, '*'>;

type RaParkUiPandaOptions = {
  /** The kit's directory, relative to Panda's `cwd`. Default `node_modules/park-ui-admin-kit`. */
  packageDir?: string;
  /**
   * The recipe CSS emitted for the kit. `all` (default): every variant of every recipe it renders with, as
   * `raParkUiPreset` does. `used`: only the variants it uses itself (`raParkUiRecipeUsage`); list in your own
   * `staticCss` any other variant you pass to its components (`DataTable`'s `variant`, …).
   */
  staticCss?: 'all' | 'used';
  /**
   * Which Park UI recipes the kit renders with. `stock` (default): the vendored Park UI 1.x theme, included here, so
   * the kit looks right with no other setup. `none`: your config supplies the recipes (your own Park UI recipes, or a
   * design system built on them); put your presets in `presets` and alias the kit's styled-system with
   * `raParkUiViteAlias`.
   */
  theme?: 'stock' | 'none';
};


const recipeRulesOf = (mode: 'all' | 'used'): RecipeRules => {
  switch (mode) {
    case 'all':
      return raParkUiPreset.staticCss.recipes;
    case 'used':
      return raParkUiUsedStaticCss.recipes;
    default:
      throw new Error(`Unknown staticCss mode: ${mode satisfies never}`);
  }
};

/**
 * What a Panda config needs for the kit: its sources to scan (`include`, `exclude`), its import name (`importMap`),
 * the stock theme and `raSidebar` recipe (`presets`, `preset`, without `staticCss`), the stock theme's plugin, and the
 * recipe CSS its components bind at runtime (`staticCss`). `withRaParkUi` merges them into a config.
 */
export const raParkUiPanda = ({
  packageDir = 'node_modules/park-ui-admin-kit',
  staticCss = 'all',
  theme = 'stock',
}: RaParkUiPandaOptions = {}) => ({
  include: [`${packageDir}/src/**/*.{ts,tsx}`],
  exclude: [
    `${packageDir}/src/**/*.test.{ts,tsx}`,
    `${packageDir}/src/**/*.stories.tsx`,
  ],
  importMap: 'park-ui-admin-kit',
  presets: theme === 'stock' ? [stockParkUiPreset] : [],
  plugins: theme === 'stock' ? [stockParkUiPlugin] : [],
  preset: definePreset({
    name: 'park-ui-admin-kit',
    theme: { extend: { slotRecipes } },
  }),
  staticCss: { recipes: recipeRulesOf(staticCss) },
});

const asArray = <T>(value: T | Array<T> | undefined): Array<T> =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];

// Panda's defaults, which a config that sets `presets` or `importMap` no longer gets.
const defaultPresets = ['@pandacss/preset-base', '@pandacss/preset-panda'];

/**
 * `config` with the kit wired in: its sources and import name added to `include`, `exclude` and `importMap`, its
 * presets and plugin to `presets` and `plugins`, and its recipes merged into `staticCss` (a recipe in both keeps the
 * rules of each).
 *
 * The stock theme goes first, so presets you add afterwards (your own Park UI recipes, a design system) override it.
 * Pass `theme: 'none'` to leave the theme entirely to your config.
 *
 * ```ts
 * export default defineConfig(withRaParkUi({ include: ['./src/**\/*.{ts,tsx}'] }));
 * ```
 */
export const withRaParkUi = (
  config: Config,
  options?: RaParkUiPandaOptions
): Config => {
  const kit = raParkUiPanda(options);
  const ownRecipes = config.staticCss?.recipes;
  return {
    ...config,
    presets: kit.presets.length
      ? [...kit.presets, ...(config.presets ?? []), kit.preset]
      : [...(config.presets ?? defaultPresets), kit.preset],
    plugins: [...(config.plugins ?? []), ...kit.plugins],
    include: [...(config.include ?? []), ...kit.include],
    exclude: [...(config.exclude ?? []), ...kit.exclude],
    importMap: [
      ...asArray(config.importMap ?? config.outdir ?? 'styled-system'),
      kit.importMap,
    ],
    staticCss: {
      ...config.staticCss,
      recipes:
        ownRecipes === '*'
          ? '*'
          : {
              ...ownRecipes,
              ...mapValues(kit.staticCss.recipes, (rules, name) => [
                ...rules,
                ...(ownRecipes?.[name] ?? []),
              ]),
            },
    },
  };
};
