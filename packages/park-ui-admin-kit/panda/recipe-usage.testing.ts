import { preset as parkUiPreset } from './stock';
import { uniq } from 'es-toolkit';
import { slotRecipes } from './recipes';
import { raParkUiRecipeUsage } from './recipe-usage';

const recipeConfigs: Record<
  string,
  { className?: string; variants?: Record<string, Record<string, unknown>> }
> = {
  ...parkUiPreset.theme.extend.recipes,
  ...parkUiPreset.theme.extend.slotRecipes,
  ...slotRecipes,
};

const recipeOfClassName = new Map(
  Object.entries(recipeConfigs).map(([name, { className }]) => [
    className ?? name,
    name,
  ])
);

// A value the recipe does not define, e.g. `interactive_false` of a `true`-only variant, has no CSS to emit.
const definesVariant = (recipe: string, key: string, value: string) =>
  recipeConfigs[recipe]?.variants?.[key]?.[value] !== undefined;

const listed: Record<
  string,
  Record<string, Array<string>>
> = raParkUiRecipeUsage;

// `button`, `dialog__content`, `button--size_sm`, `dialog__content--size_lg`
const recipeClass = /^(.+?)(?:__[a-zA-Z]+)?(?:--([a-zA-Z]+)_(.+))?$/;

const unlistedUsageOf = (className: string) => {
  const [, prefix = '', key, value] = recipeClass.exec(className) ?? [];
  const recipe = recipeOfClassName.get(prefix);
  return recipe === undefined
    ? undefined
    : listed[recipe] === undefined
      ? recipe
      : key !== undefined &&
          value !== undefined &&
          definesVariant(recipe, key, value) &&
          !listed[recipe][key]?.includes(value)
        ? `${recipe}.${key}=${value}`
        : undefined;
};

/**
 * The recipes and variant values among `classNames` (Panda's generated class names, from CSS or the DOM) that
 * `raParkUiRecipeUsage` does not list, as `recipe` or `recipe.variant=value`.
 */
export const unlistedRecipeUsage = (classNames: Iterable<string>) =>
  uniq(
    [...classNames]
      .map(unlistedUsageOf)
      .filter((unlisted) => unlisted !== undefined)
  ).sort((a, b) => a.localeCompare(b));
