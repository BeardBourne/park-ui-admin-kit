import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadConfigFromFile } from 'vite';
import { expect, it, onTestFinished } from 'vitest';
import { raParkUiViteAlias } from './vite';

/** An app with the kit in its `node_modules`, as far as its Vite config needs the kit. */
const appWithKit = (viteConfig: string) => {
  const app = mkdtempSync(join(tmpdir(), 'park-ui-admin-kit-'));
  onTestFinished(() => rmSync(app, { recursive: true }));
  for (const part of ['package.json', 'panda']) {
    cpSync(
      join(import.meta.dirname, '..', part),
      join(app, 'node_modules', 'park-ui-admin-kit', part),
      { recursive: true }
    );
  }
  const file = join(app, 'vite.config.ts');
  writeFileSync(file, viteConfig);
  return file;
};

it('is loaded by a Vite config from node_modules, where Node strips no types', async () => {
  const file = appWithKit(`
    import { raParkUiViteAlias } from 'park-ui-admin-kit/vite';
    export default { resolve: { alias: raParkUiViteAlias('/app/styled-system') } };
  `);
  const loaded = await loadConfigFromFile(
    { command: 'build', mode: 'production' },
    file,
    undefined,
    'silent'
  );
  expect(loaded?.config.resolve?.alias).toEqual(
    raParkUiViteAlias('/app/styled-system')
  );
});
