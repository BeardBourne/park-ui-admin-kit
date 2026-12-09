import { defineConfig } from '@pandacss/dev';
import { preset as parkUiPreset } from './stock';
import { slotRecipes } from './recipes';

// What Panda's extractor finds in the kit's sources on its own, with no `staticCss`: `recipe-usage.test.ts` checks it
// against `raParkUiRecipeUsage`. Run with `--cwd` at the package root.
export default defineConfig({
  presets: [
    parkUiPreset,
    { name: 'park-ui-admin-kit', theme: { extend: { slotRecipes } } },
  ],
  preflight: false,
  jsxFramework: 'react',
  outdir: 'styled-system',
  importMap: 'park-ui-admin-kit',
  include: ['./src/**/*.{ts,tsx}'],
  exclude: ['./src/**/*.test.{ts,tsx}', './src/**/*.stories.tsx'],
});
