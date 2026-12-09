import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { unlistedRecipeUsage } from './recipe-usage.testing';

const packageRoot = join(import.meta.dirname, '..');

// Panda matches JSX by name, by default the recipe's name capitalized: the kit's own `NumberInput` and `Spinner`, and
// Ark's `Clipboard`, share one with a Park UI recipe they don't render with.
const jsxNameCollisions = ['clipboard', 'numberInput', 'spinner'];

const extractedClassNames = () => {
  const outfile = join(
    mkdtempSync(join(tmpdir(), 'park-ui-admin-kit-')),
    'extracted.css'
  );
  execFileSync(
    'pnpm',
    [
      'exec',
      'panda',
      'cssgen',
      '--minimal',
      '--log-level=error',
      `--cwd=${packageRoot}`,
      `--config=${join(packageRoot, 'panda/extract.config.ts')}`,
      `--outfile=${outfile}`,
    ],
    { cwd: packageRoot, stdio: 'pipe' }
  );
  return [
    ...readFileSync(outfile, 'utf-8').matchAll(/\.([a-zA-Z][\w-]*)/g),
  ].map(([, className = '']) => className);
};

describe('raParkUiRecipeUsage', () => {
  it('lists every recipe and variant the components use statically', () => {
    expect(
      unlistedRecipeUsage(extractedClassNames()).filter(
        (usage) => !jsxNameCollisions.includes(usage)
      )
    ).toEqual([]);
  }, 60_000);
});
