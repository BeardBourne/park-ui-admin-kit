import { defineConfig } from '@pandacss/dev';
import presetBase from '@pandacss/preset-base';
import {
  plugin as parkUiPlugin,
  preset as parkUiPreset,
} from './panda/stock';
import { raParkUiPreset } from './panda/preset';

// This package's own codegen, against the stock Park UI theme. Components import `park-ui-admin-kit/css` etc. by
// the package's own name; consuming apps add that name to their Panda `importMap` and this package's `src` to
// `include`. An app whose Park UI recipes differ from stock (its own design system) also aliases those imports to its
// own generated `styled-system`, so the class names and default variants come from its recipes, not these.
export default defineConfig({
  presets: [presetBase, parkUiPreset, raParkUiPreset],
  plugins: [parkUiPlugin],
  preflight: false,
  jsxFramework: 'react',
  outdir: 'styled-system',
  outExtension: 'mjs',
  // As in design-system: keep extensions in generated imports so plain Node
  // ESM (vitest) resolves them; this also emits the .d.mts that `exports` names.
  forceImportExtension: true,
  importMap: 'park-ui-admin-kit',
  include: ['./src/**/*.{ts,tsx}'],
  exclude: [],
});
