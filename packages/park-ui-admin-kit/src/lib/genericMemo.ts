// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import type { FunctionComponent } from 'react';
import { memo } from 'react';

/**
 * A version of React.memo that preserves the original component type allowing it to accept generics.
 * See {@link https://stackoverflow.com/a/70890101}
 */
export function genericMemo<T extends FunctionComponent<never>>(
  component: T
): T {
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- memo erases generics; the memoized component is the same function at runtime
  return memo(component) as unknown as T;
}
