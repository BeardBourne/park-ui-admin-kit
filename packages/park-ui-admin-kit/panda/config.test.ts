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
