import { cleanup } from '@testing-library/react';
import { afterEach, expect, vi } from 'vitest';
import { unlistedRecipeUsage } from './panda/recipe-usage.testing';

// jsdom does not implement matchMedia
vi.stubGlobal('matchMedia', (query: string) => ({
  matches: false,
  media: query,
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
}));

vi.stubGlobal('scrollTo', () => undefined);

// jsdom does not implement Element#scrollTo either, which Ark's Select calls on its content when it opens
Element.prototype.scrollTo = () => undefined;

// jsdom does not implement ResizeObserver, which Ark's positioned popups (Combobox, …) observe their anchor with
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
  }
);

// Every test doubles as a check of `raParkUiRecipeUsage`: what a component rendered with must be in it, including
// variants bound at runtime, which `panda/recipe-usage.test.ts`'s static extraction can't see.
// Tests may also pass a variant as a consumer would; those are the consumer's to list, not the kit's.
const chosenByTests = new Set(['table.variant=surface']);

afterEach(() => {
  const unlisted = unlistedRecipeUsage(
    [...document.querySelectorAll('[class]')].flatMap((element) => [
      ...element.classList,
    ])
  ).filter((usage) => !chosenByTests.has(usage));
  cleanup();
  expect(
    unlisted,
    'add these to raParkUiRecipeUsage (panda/recipe-usage.ts)'
  ).toEqual([]);
});
