import { definePreset } from '@pandacss/dev';
import { mapValues } from 'es-toolkit';
import { slotRecipes } from './recipes';
import {
  plugin as stockParkUiPlugin,
  preset as stockParkUiPreset,
} from './stock';

// The vendored Park UI 1.x theme, shipped with the kit so the stock look needs no separate package. `withRaParkUi`
// includes it by default; pass `theme: 'none'` to supply your own Park UI recipes instead.
export { stockParkUiPlugin, stockParkUiPreset };

const allVariants: ['*'] = ['*'];

// The Park UI 1.x recipes the kit's components render with, by their standard names. They come from the stock theme
// (`./stock`) by default, or from the app: its own Park UI recipes or a design system built on them (`theme: 'none'`).
const parkRecipes = [
  'accordion',
  'alert',
  'avatar',
  'badge',
  'breadcrumb',
  'button',
  'card',
  'checkbox',
  'combobox',
  'dialog',
  'drawer',
  'field',
  'fileUpload',
  'heading',
  'icon',
  'input',
  'link',
  'menu',
  'pagination',
  'popover',
  'radioGroup',
  'select',
  'skeleton',
  'switchRecipe',
  'table',
  'tabs',
  'tagsInput',
  'textarea',
  'toast',
  'tooltip',
] as const;

// Recipes are named `ra*` so they never clash with a consumer's own recipes. They exist only for what Park UI has no
// recipe for (the sidebar), and reference only Park UI 1.x semantic tokens (`fg.default`, `border`, `canvas`,
// `gray.surface.bg`, `colorPalette.solid.bg`, …).
//
// Components bind recipes at runtime (`createSlotRecipeContext`), which Panda cannot see statically, so every recipe
// is emitted in full via `staticCss`.
export const raParkUiPreset = definePreset({
  name: 'park-ui-admin-kit',
  theme: { extend: { slotRecipes } },
  staticCss: {
    recipes: {
      ...Object.fromEntries(parkRecipes.map((name) => [name, allVariants])),
      ...mapValues(slotRecipes, () => allVariants),
    },
  },
});
