// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css } from 'park-ui-admin-kit/css';
import { Translate, useTimeout } from 'ra-core';
import type { HTMLAttributes } from 'react';
import { Spinner } from './spinner';

const wrapper = css({
  alignItems: 'center',
  display: 'flex',
  flexDirection: 'column',
  h: 'full',
  justifyContent: 'center',
});
const body = css({ color: 'fg.muted', py: '1', textAlign: 'center' });
const heading = css({ color: 'fg.default', mt: '3', fontSize: '2xl' });

export function Loading(props: LoadingProps) {
  const {
    loadingPrimary = 'ra.page.loading',
    loadingSecondary = 'ra.message.loading',
    delay = 1000,
    ...rest
  } = props;
  const delayHasPassed = useTimeout(delay);
  return delayHasPassed ? (
    <div className={wrapper} {...rest}>
      <div className={body}>
        <Spinner size="large" />
        <h5 className={heading}>
          <Translate i18nKey={loadingPrimary}>{loadingPrimary}</Translate>
        </h5>
        <p>
          <Translate i18nKey={loadingSecondary}>{loadingSecondary}</Translate>
        </p>
      </div>
    </div>
  ) : null;
}

export interface LoadingProps extends HTMLAttributes<HTMLDivElement> {
  loadingPrimary?: string;
  loadingSecondary?: string;
  delay?: number;
}
