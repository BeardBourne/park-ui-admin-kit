import { mapValues } from 'es-toolkit';

// Every recipe the kit's components render with, and every value of each variant they set, pass on by default, or get
// from the recipe's `defaultVariants`. Recipes listed without variants render with their defaults only. Kept exact by
// `recipe-usage.test.ts`, which fails when a component renders a recipe or a variant value missing here.
//
// A variant a consumer picks through a kit prop (`DataTable`'s `variant`, `DeleteButton`'s `variant`, …) is not here
// unless the kit itself uses it: list it in your own `staticCss`.
export const raParkUiRecipeUsage = {
  accordion: { size: ['md'], variant: ['outline'] },
  alert: {
    size: ['md'],
    status: ['error', 'info', 'warning'],
    variant: ['subtle'],
  },
  avatar: { shape: ['full'], size: ['md', 'xs'], variant: ['subtle'] },
  badge: { size: ['md', 'sm'], variant: ['outline', 'subtle'] },
  breadcrumb: { size: ['md'], variant: ['plain'] },
  button: {
    size: ['2xs', 'md', 'sm', 'xs'],
    variant: ['outline', 'plain', 'solid', 'subtle'],
  },
  card: { variant: ['elevated', 'outline'] },
  checkbox: { size: ['md', 'sm'], variant: ['outline', 'solid'] },
  combobox: { size: ['md'], variant: ['outline'] },
  dialog: {
    motionPreset: ['scale'],
    placement: ['center'],
    scrollBehavior: ['outside'],
    size: ['lg', 'md'],
  },
  drawer: { placement: ['end', 'start'], size: ['md', 'sm', 'xs'] },
  field: {},
  fileUpload: { size: ['md'] },
  heading: {},
  icon: { size: ['md'] },
  input: { size: ['md', 'sm'], variant: ['outline'] },
  link: { variant: ['underline'] },
  menu: { size: ['md'] },
  pagination: {},
  popover: {},
  radioGroup: { size: ['md', 'sm'], variant: ['solid'] },
  raSidebar: {},
  select: { size: ['md', 'sm'], variant: ['outline'] },
  skeleton: { loading: ['true'], variant: ['pulse'] },
  switchRecipe: { size: ['md', 'sm'], variant: ['solid'] },
  table: { interactive: ['true'], size: ['md'], variant: ['plain'] },
  tabs: { size: ['md'], variant: ['line'] },
  tagsInput: { size: ['md'], variant: ['outline'] },
  textarea: { size: ['md'], variant: ['surface'] },
  toast: {},
  tooltip: {},
} satisfies Record<string, Record<string, Array<string>>>;

/** `staticCss` that emits exactly `raParkUiRecipeUsage`: the base styles of each recipe and only the variants listed. */
export const raParkUiUsedStaticCss = {
  recipes: mapValues(
    raParkUiRecipeUsage,
    (variants: Record<string, Array<string>>) => [variants]
  ),
};
