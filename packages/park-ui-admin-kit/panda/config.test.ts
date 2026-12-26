import { describe, expect, it } from 'vitest';
import { raParkUiPanda, withRaParkUi } from './config';
import { raParkUiPreset, stockParkUiPreset } from './preset';
import { raParkUiUsedStaticCss } from './recipe-usage';
import { raParkUiViteAlias } from './vite';

describe('withRaParkUi', () => {
  it('adds the kit to include, exclude, importMap and presets, keeping the config’s own', () => {
    const config = withRaParkUi({
      presets: ['@pandacss/preset-base'],
      include: ['./src/**/*.tsx'],
      importMap: '@acme/styled-system',
    });
    expect(config.include).toEqual([
      './src/**/*.tsx',
      'node_modules/park-ui-admin-kit/src/**/*.{ts,tsx}',
    ]);
    expect(config.exclude).toEqual([
      'node_modules/park-ui-admin-kit/src/**/*.test.{ts,tsx}',
      'node_modules/park-ui-admin-kit/src/**/*.stories.tsx',
    ]);
    expect(config.importMap).toEqual(['@acme/styled-system', 'park-ui-admin-kit']);
    // The stock theme first, so the config’s own presets override it.
    expect(config.presets).toEqual([
      stockParkUiPreset,
      '@pandacss/preset-base',
      raParkUiPanda().preset,
    ]);
  });

  it('includes the stock theme and import name when the config sets no presets', () => {
    const config = withRaParkUi({ outdir: 'panda' }, { packageDir: '../kit' });
    expect(config.presets).toEqual([
      stockParkUiPreset,
      raParkUiPanda().preset,
    ]);
    expect(config.importMap).toEqual(['panda', 'park-ui-admin-kit']);
    expect(config.include).toEqual(['../kit/src/**/*.{ts,tsx}']);
  });

  it('shows the box of a solid checkbox, which upstream’s theme leaves out', () => {
    const { solid } =
      stockParkUiPreset.theme.extend.slotRecipes.checkbox.variants.variant;
    expect(solid.control).toMatchObject({
      borderColor: 'border',
      _checked: { bg: 'colorPalette.solid.bg' },
    });
    expect(solid.control).not.toHaveProperty('control');
  });

  it('leaves the theme to the config with theme: none', () => {
    expect(withRaParkUi({}, { theme: 'none' }).presets).toEqual([
      '@pandacss/preset-base',
      '@pandacss/preset-panda',
      raParkUiPanda({ theme: 'none' }).preset,
    ]);
    expect(
      withRaParkUi(
        { presets: ['@acme/preset'] },
        { theme: 'none' }
      ).presets
    ).toEqual(['@acme/preset', raParkUiPanda({ theme: 'none' }).preset]);
  });

  it('adds the stock theme’s plugin, after the config’s own', () => {
    const ownPlugin = { name: 'own' };
    expect(
      withRaParkUi({ plugins: [ownPlugin] }).plugins?.map(({ name }) => name)
    ).toEqual(['own', 'Remove Panda Preset Colors']);
    expect(
      withRaParkUi({}, { theme: 'none' }).plugins
    ).toEqual([]);
  });

  it('emits every variant by default, as raParkUiPreset does', () => {
    expect(withRaParkUi({}).staticCss).toEqual(raParkUiPreset.staticCss);
  });

  it('emits only the used variants with staticCss: used', () => {
    expect(withRaParkUi({}, { staticCss: 'used' }).staticCss).toEqual(
      raParkUiUsedStaticCss
    );
  });

  it('merges the config’s own staticCss rules with the kit’s instead of replacing them', () => {
    const { staticCss } = withRaParkUi(
      {
        staticCss: {
          css: [{ properties: { color: ['red'] } }],
          recipes: { badge: [{ variant: ['solid'] }], kbd: ['*'] },
        },
      },
      { staticCss: 'used' }
    );
    expect(staticCss?.css).toEqual([{ properties: { color: ['red'] } }]);
    expect(staticCss?.recipes).toMatchObject({
      badge: [
        { size: ['md', 'sm'], variant: ['outline', 'subtle'] },
        { variant: ['solid'] },
      ],
      button: raParkUiUsedStaticCss.recipes.button,
      kbd: ['*'],
    });
  });

  it('leaves recipes: "*" as it is', () => {
    expect(
      withRaParkUi({ staticCss: { recipes: '*' } }).staticCss?.recipes
    ).toBe('*');
  });
});

describe('the layers of the stock theme', () => {
  const { slotRecipes, tokens } = stockParkUiPreset.theme.extend;
  const layerOf = (name: keyof typeof tokens.zIndex) =>
    Number(tokens.zIndex[name].value);

  /** The z-index of an open part, `layerIndex` being how many dialogs and lists are open below it, as Ark counts. */
  const openLayer = (
    recipe: 'combobox' | 'dialog' | 'menu' | 'popover' | 'select' | 'tooltip',
    layerIndex: number
  ) => {
    const content: Record<string, unknown> = {
      '--z-index-popover': 'zIndex.popover',
      '--layer-index': layerIndex,
      ...slotRecipes[recipe].base?.content,
    };
    // `calc(a + b)`, a token or a variable, down to its number.
    const valueOf = (value: string): number => {
      const [, sum] = /^calc\((.*)\)$/.exec(value) ?? [];
      if (sum !== undefined) {
        return sum
          .split(' + ')
          .reduce((total, part) => total + valueOf(part), 0);
      }
      const [, variable] = /^var\((--[\w-]+)/.exec(value) ?? [];
      if (variable !== undefined) {
        return valueOf(String(content[variable]));
      }
      const token = Object.keys(tokens.zIndex).find((name) =>
        [name, `zIndex.${name}`, `{zIndex.${name}}`].includes(value)
      );
      return token === undefined
        ? Number(value)
        : layerOf(token as keyof typeof tokens.zIndex);
    };
    return valueOf(String(content.zIndex));
  };

  it.each(['combobox', 'menu', 'select'] as const)(
    'opens the list of a %s above the dialog it stands in',
    (list) => {
      expect(openLayer('dialog', 0)).toBe(layerOf('modal'));
      expect(openLayer(list, 1)).toBeGreaterThan(openLayer('dialog', 0));
      // A dialog opened from a dialog, and a popover.
      expect(openLayer(list, 2)).toBeGreaterThan(openLayer('dialog', 1));
      expect(openLayer(list, 1)).toBeGreaterThan(openLayer('popover', 0));
      // Ark drops `--layer-index` as soon as the list closes, while it still fades out.
      expect(openLayer(list, 0)).toBeGreaterThan(openLayer('dialog', 1));
    }
  );

  it.each(['combobox', 'menu', 'select'] as const)(
    'keeps the list of a %s above the sticky parts and below toasts and tooltips',
    (list) => {
      expect(openLayer(list, 0)).toBeGreaterThan(layerOf('sticky'));
      expect(openLayer(list, 5)).toBeLessThan(layerOf('toast'));
      expect(openLayer(list, 5)).toBeLessThan(layerOf('tooltip'));
    }
  );

  it('shows a tooltip above dialogs, popovers and lists, however many are open', () => {
    for (const below of [
      'combobox',
      'dialog',
      'menu',
      'popover',
      'select',
    ] as const) {
      expect(openLayer('tooltip', 0)).toBeGreaterThan(openLayer(below, 5));
    }
  });
});

describe('raParkUiViteAlias', () => {
  it('points the kit’s styled-system imports at the given directory', () => {
    const [alias] = raParkUiViteAlias('/app/styled-system');
    expect(
      'park-ui-admin-kit/recipes'.replace(
        alias?.find ?? '',
        alias?.replacement ?? ''
      )
    ).toBe('/app/styled-system/recipes/index.mjs');
    expect(alias?.find.test('park-ui-admin-kit/cognito')).toBe(false);
    expect(
      raParkUiViteAlias('/app/styled-system', { extension: 'js' })[0]
        ?.replacement
    ).toBe('/app/styled-system/$1/index.js');
  });
});
