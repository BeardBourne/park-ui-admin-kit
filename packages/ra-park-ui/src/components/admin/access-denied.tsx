// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { Lock } from 'lucide-react';
import { Translate } from 'ra-core';
import * as styles from './status-page.styles';

/**
 * Page displayed when the current user doesn't have the permissions to access a page.
 *
 * Used by default by `<Admin accessDenied>`, and can be passed to `<CanAccess accessDenied>`.
 */
export function AccessDenied() {
  return (
    <div className={styles.wrapper}>
      <Lock className={styles.icon} />
      <h1 className={styles.title}>
        <Translate i18nKey="ra.page.access_denied" />
      </h1>
      <p className={styles.description}>
        <Translate i18nKey="ra.message.access_denied" />
      </p>
    </div>
  );
}
