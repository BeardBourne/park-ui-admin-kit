// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css } from 'ra-park-ui/css';
import type { ReactNode } from 'react';

const layout = css({ display: 'flex', flexDirection: 'column', gap: '4' });

/**
 * @deprecated Use a simple flex column instead
 */
export function SimpleShowLayout({ children }: { children: ReactNode }) {
  return <div className={layout}>{children}</div>;
}
