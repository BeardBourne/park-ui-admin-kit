// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css } from 'park-ui-admin-kit/css';
import { Form, required, useLogin, useNotify, useTranslate } from 'ra-core';
import type { FieldValues, SubmitHandler } from 'react-hook-form';
import { useState } from 'react';
import { Button } from '../ui/button';
import { Notification } from './notification';
import { TextInput } from './text-input';

const page = css({
  alignItems: 'center',
  display: 'flex',
  justifyContent: 'center',
  minH: '100vh',
  p: '4',
});
const panel = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '6',
  maxW: '350px',
  width: 'full',
});
const heading = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
  textAlign: 'center',
});
const title = css({ fontSize: '2xl', fontWeight: 'semibold' });
const form = css({ display: 'flex', flexDirection: 'column', gap: '8' });

const errorMessageOf = (error: unknown) =>
  typeof error === 'string'
    ? error
    : error instanceof Error && error.message
      ? error.message
      : undefined;

export function LoginPage(props: { redirectTo?: string }) {
  const { redirectTo } = props;
  const [loading, setLoading] = useState(false);
  const login = useLogin();
  const notify = useNotify();
  const translate = useTranslate();

  const handleSubmit: SubmitHandler<FieldValues> = (values) => {
    setLoading(true);
    login(values, redirectTo)
      .then(() => setLoading(false))
      .catch((error) => {
        setLoading(false);
        const message = errorMessageOf(error);
        notify(message ?? 'ra.auth.sign_in_error', {
          type: 'error',
          messageArgs: { _: message },
        });
      });
  };

  return (
    <div className={page}>
      <div className={panel}>
        <div className={heading}>
          <h1 className={title}>
            {translate('ra.auth.sign_in', { _: 'Sign in' })}
          </h1>
        </div>
        <Form className={form} onSubmit={handleSubmit}>
          <TextInput
            label="Email"
            source="email"
            type="email"
            validate={required()}
          />
          <TextInput
            label="Password"
            source="password"
            type="password"
            validate={required()}
          />
          <Button type="submit" disabled={loading}>
            {translate('ra.auth.sign_in', { _: 'Sign in' })}
          </Button>
        </Form>
      </div>
      <Notification />
    </div>
  );
}
