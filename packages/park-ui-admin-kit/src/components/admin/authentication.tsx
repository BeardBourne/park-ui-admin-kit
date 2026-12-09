// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css, cx } from 'park-ui-admin-kit/css';
import { CircleAlert, LockIcon } from 'lucide-react';
import {
  LinkBase,
  Translate,
  useHandleAuthCallback,
  useTranslate,
} from 'ra-core';
import { Button } from '../ui/button';
import { Loading } from './loading';

const wrapper = css({
  alignItems: 'center',
  display: 'flex',
  flexDirection: 'column',
  h: 'full',
  justifyContent: 'center',
});

const heading = css({
  alignItems: 'center',
  display: 'flex',
  gap: '3',
  my: '5',
  fontSize: '3xl',
});

const headingIcon = css({ boxSize: '8' });

const message = css({ my: '5' });

export function AuthError(props: AuthErrorProps) {
  const {
    className,
    title = 'ra.page.error',
    message: messageProp = 'ra.message.auth_error',
    ...rest
  } = props;
  const translate = useTranslate();
  return (
    <div className={cx(wrapper, className)} {...rest}>
      <h1 className={heading} role="alert">
        <CircleAlert className={headingIcon} />
        <Translate i18nKey={title} />
      </h1>
      <p className={message}>{translate(messageProp, { _: messageProp })}</p>
      <Button asChild>
        <LinkBase to="/login">
          <LockIcon /> {translate('ra.auth.sign_in', { _: 'Sign in' })}
        </LinkBase>
      </Button>
    </div>
  );
}

/**
 * A standalone page to be used in a route called by external authentication services (e.g. OAuth)
 * after the user has been authenticated.
 *
 * Copy and adapt this component to implement your own login logic
 * (e.g. to show a different waiting screen, start onboarding procedures, etc.).
 *
 * @example
 *     import MyAuthCallbackPage from './MyAuthCallbackPage';
 *     const App = () => (
 *         <Admin authCallbackPage={MyAuthCallbackPage} authProvider={authProvider}>
 *             ...
 *         </Admin>
 *     );
 */
export function AuthCallback() {
  const { error } = useHandleAuthCallback();
  return error ? (
    <AuthError message={error instanceof Error ? error.message : undefined} />
  ) : (
    <Loading />
  );
}

export interface AuthErrorProps {
  className?: string;
  title?: string;
  message?: string;
}
