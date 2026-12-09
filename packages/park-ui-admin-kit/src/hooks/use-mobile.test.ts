// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useIsMobile } from './use-mobile';

const setViewport = (width: number) => {
  vi.stubGlobal('innerWidth', width);
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: width < 768,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
};

describe('useIsMobile', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should return false if browser is not mobile', () => {
    setViewport(1920);
    const { result } = renderHook(() => useIsMobile());

    expect(result.current).toBe(false);
  });

  it('should return true if browser is mobile', () => {
    setViewport(414);
    const { result } = renderHook(() => useIsMobile());

    expect(result.current).toBe(true);
  });
});
