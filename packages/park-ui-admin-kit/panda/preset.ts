import { definePreset } from '@pandacss/dev';
import { mapValues } from 'es-toolkit';
import { slotRecipes } from './recipes';
import { plugin as stockParkUiPlugin, preset as upstreamPreset } from './stock';

const { extend } = upstreamPreset.theme;
const { checkbox, combobox, menu, select, tooltip } = extend.slotRecipes;
if (checkbox.variants === undefined) {
  throw new Error('The stock theme’s checkbox has no variants');
}
const { solid } = checkbox.variants.variant;

// Above every dialog, as Park UI's popover, and above what the list itself was opened from: Ark counts the open layers
// in `--layer-index`, which the dialog adds to its own.
const listLayer = 'calc({zIndex.popover} + var(--layer-index, 0))';

// The vendored Park UI 1.x theme, shipped with the kit so the stock look needs no separate package. `withRaParkUi`
// includes it by default; pass `theme: 'none'` to supply your own Park UI recipes instead.
//
// Upstream nests the styles of the solid checkbox, its default, one level too deep. Panda drops them, and the box
// never shows. It also puts the lists of select, combobox and menu at `dropdown`, below `modal`, so they open behind the
// dialog they stand in, and gives the tooltip no layer at all, so it is hidden behind one too. All of it is mended here,
// because `./stock` is upstream's own copy (`scripts/sync-park-ui-preset.sh`).
export const stockParkUiPreset = {
  ...upstreamPreset,
  theme: {
    ...upstreamPreset.theme,
    extend: {
      ...extend,
      slotRecipes: {
        ...extend.slotRecipes,
        checkbox: {
          ...checkbox,
          variants: {
            ...checkbox.variants,
            variant: {
              ...checkbox.variants.variant,
              solid: { ...solid, control: solid.control.control },
            },
          },
        },
        combobox: {
          ...combobox,
          base: {
            ...combobox.base,
            content: { ...combobox.base?.content, zIndex: listLayer },
          },
        },
        menu: {
          ...menu,
          base: {
            ...menu.base,
            // The recipe adds `--layer-index` to it.
            content: {
              ...menu.base?.content,
              '--menu-z-index': 'zIndex.popover',
            },
          },
        },
        select: {
          ...select,
          base: {
            ...select.base,
            content: { ...select.base?.content, zIndex: listLayer },
          },
        },
        tooltip: {
          ...tooltip,
          base: {
            ...tooltip.base,
            content: { ...tooltip.base?.content, zIndex: 'tooltip' },
          },
        },
      },
    },
  },
};
export { stockParkUiPlugin };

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
