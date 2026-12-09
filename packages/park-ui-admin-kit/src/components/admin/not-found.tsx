// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { History, SearchX } from 'lucide-react';
import { Translate, useAuthenticated } from 'ra-core';
import { Button } from '../ui/button';
import { Loading } from './loading';
import * as styles from './status-page.styles';

function goBack() {
  window.history.go(-1);
}

/**
 * Fallback page displayed when no route matches the current URL.
 */
export function NotFound() {
  const { isPending } = useAuthenticated();
  return isPending ? (
    <Loading />
  ) : (
    <div className={styles.wrapper}>
      <SearchX className={styles.icon} />
      <h1 className={styles.title}>
        <Translate i18nKey="ra.page.not_found" />
      </h1>
      <p className={styles.description}>
        <Translate i18nKey="ra.message.not_found" />
      </p>
      <Button className={styles.action} onClick={goBack}>
        <History />
        <Translate i18nKey="ra.action.back" />
      </Button>
    </div>
  );
}
