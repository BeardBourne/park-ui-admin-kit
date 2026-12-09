// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { FileQuestionMark } from 'lucide-react';
import { useTranslate } from 'ra-core';
import type { ReactNode } from 'react';
import * as styles from './status-page.styles';

/**
 * Displayed by `<ListGuesser>` when there is no record to guess the columns from.
 */
export function GuesserEmpty({
  title = 'ra.guesser.empty.title',
  message = 'ra.guesser.empty.message',
}: GuesserEmptyProps) {
  const translate = useTranslate();
  const translated = (node: ReactNode) =>
    typeof node === 'string' ? translate(node, { _: node }) : node;

  return (
    <div className={styles.wrapper}>
      <FileQuestionMark className={styles.icon} />
      <h2 className={styles.title}>{translated(title)}</h2>
      <p className={styles.description}>{translated(message)}</p>
    </div>
  );
}

export interface GuesserEmptyProps {
  title?: ReactNode;
  message?: ReactNode;
}
