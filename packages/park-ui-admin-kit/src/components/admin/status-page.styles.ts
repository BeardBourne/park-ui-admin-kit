import { css, cx } from 'park-ui-admin-kit/css';
import { heading } from 'park-ui-admin-kit/recipes';

// Shared by the full-page NotFound, AccessDenied and GuesserEmpty messages.

/** @package */
export const wrapper = css({
  display: 'flex',
  minH: '50vh',
  flex: '1',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '2',
  textAlign: 'center',
});

/** @package */
export const icon = css({ boxSize: '16', color: 'fg.muted' });

/** @package */
export const title = cx(heading(), css({ fontSize: '2xl' }));

/** @package */
export const description = css({ maxW: 'xl', color: 'fg.muted' });

/** @package */
export const action = css({ mt: '3' });
