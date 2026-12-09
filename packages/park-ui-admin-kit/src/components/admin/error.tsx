// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css } from 'park-ui-admin-kit/css';
import { CircleAlert, History } from 'lucide-react';
import { Translate, useResetErrorBoundaryOnLocationChange } from 'ra-core';
import type { ErrorInfo, HTMLAttributes } from 'react';
import type { FallbackProps } from '../../lib/ErrorBoundary';
import * as Accordion from '../ui/accordion';
import { Button } from '../ui/button';

const wrapper = css({
  alignItems: 'center',
  display: 'flex',
  flexDirection: 'column',
  gap: '5',
});

const heading = css({
  alignItems: 'center',
  display: 'flex',
  gap: '3',
  my: '5',
  fontSize: '3xl',
});

const headingIcon = css({ boxSize: '8' });

const details = css({ mt: '1', width: 'full', maxW: '2xl' });

const stack = css({ fontSize: 'xs', whiteSpace: 'pre-wrap' });

const back = css({ mt: '8' });

function goBack() {
  window.history.go(-1);
}

export function Error(props: InternalErrorProps) {
  const { error, errorInfo, resetErrorBoundary, ...rest } = props;

  useResetErrorBoundaryOnLocationChange(resetErrorBoundary);

  return (
    <div className={wrapper} {...rest}>
      <h1 className={heading} role="alert">
        <CircleAlert className={headingIcon} />
        <Translate i18nKey="ra.page.error" />
      </h1>
      <div>
        <Translate i18nKey="ra.message.error" />
      </div>
      {process.env.NODE_ENV !== 'production' && (
        <Accordion.Root multiple collapsible className={details}>
          <Accordion.Item value="error">
            <Accordion.ItemTrigger>
              <Translate i18nKey={error.message}>{error.message}</Translate>
              <Accordion.ItemIndicator />
            </Accordion.ItemTrigger>
            <Accordion.ItemContent>
              <Accordion.ItemBody>
                <pre className={stack}>{errorInfo?.componentStack}</pre>
              </Accordion.ItemBody>
            </Accordion.ItemContent>
          </Accordion.Item>
        </Accordion.Root>
      )}
      <div className={back}>
        <Button onClick={goBack}>
          <History />
          <Translate i18nKey="ra.action.back" />
        </Button>
      </div>
    </div>
  );
}

interface InternalErrorProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, FallbackProps {
  className?: string;
  errorInfo?: ErrorInfo;
}

export interface ErrorProps extends Pick<FallbackProps, 'error'> {
  errorInfo?: ErrorInfo;
}
