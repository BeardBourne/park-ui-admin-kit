import { css } from 'park-ui-admin-kit/css';
import { isNil } from 'es-toolkit';
import type { ReactNode } from 'react';

const layoutClass = css({
  alignItems: { base: 'stretch', md: 'flex-start' },
  display: 'flex',
  flexDirection: { base: 'column', md: 'row' },
  gap: { base: '0', md: '4' },
});

// A flex basis of 0 lets the main content give way to the aside instead of pushing it off screen.
const mainClass = css({ flex: '1 1 0', minWidth: '0' });

// As in react-admin, the aside sizes itself (give it a width); below `md` it takes the full width.
const asideClass = css({
  flexShrink: '0',
  my: '2',
  width: { base: 'full', md: 'auto' },
});

/**
 * Puts a view's `aside` beside its main content on wide screens and below it on narrow ones, like react-admin's
 * `aside` prop. The aside renders inside the view's controller, so it reads the same record or list context.
 *
 * @package
 */
export function AsideLayout({
  aside,
  children,
}: {
  aside: ReactNode;
  children: ReactNode;
}) {
  return isNil(aside) || typeof aside === 'boolean' ? (
    children
  ) : (
    <div className={layoutClass}>
      <div className={mainClass}>{children}</div>
      <div className={asideClass}>{aside}</div>
    </div>
  );
}
