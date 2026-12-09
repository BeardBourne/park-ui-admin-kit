import type { ReactNode } from 'react';

/** What React renders as nothing, plus the empty string; the truthiness check sak writes as `!node`. */
export const isEmptyNode = (node: ReactNode) =>
  node === undefined ||
  node === null ||
  typeof node === 'boolean' ||
  node === '';
