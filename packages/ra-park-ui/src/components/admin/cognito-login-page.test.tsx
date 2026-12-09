import { fireEvent, render, screen } from '@testing-library/react';
import {
  type CognitoAuthFunctions,
  cognitoAuthProvider,
} from '../../core/cognito';
import fakeRestProvider from 'ra-data-fakerest';
import { Resource, TestMemoryRouter } from 'ra-core';
import { describe, expect, it } from 'vitest';
import { Admin } from './admin';
import {
  CognitoLoginPage,
  type CognitoLoginPageProps,
} from './cognito-login-page';

const cognitoError = (name: string) => Object.assign(new Error(name), { name });

// `temp@example.com` signed in with a temporary password, for which any new password of 8+ characters is accepted;
// `totp@example.com` has an authenticator app and `setup@example.com` must add one, both accepting the code 123456;
// `sms@example.com`'s pool asks for an SMS code, which the page has no screen for.
const fakeAuth = (setupAppNames: Array<string> = []): CognitoAuthFunctions => {
  let pending: 'none' | 'newPassword' | 'totpCode' | 'totpSetup' = 'none';
  let signedIn = false;
  const done = () => {
    pending = 'none';
    signedIn = true;
    return Promise.resolve({ nextStep: { signInStep: 'DONE' } } as const);
  };
  return {
    signIn: ({ username, password }) => {
      const step =
        password !== 'password' && password !== 'temporary'
          ? undefined
          : username === 'temp@example.com' && password === 'temporary'
            ? 'newPassword'
            : username === 'totp@example.com'
              ? 'totpCode'
              : username === 'setup@example.com'
                ? 'totpSetup'
                : username === 'sms@example.com'
                  ? 'sms'
                  : undefined;
      pending = step === 'sms' || step === undefined ? 'none' : step;
      switch (step) {
        case undefined:
          return Promise.reject(cognitoError('NotAuthorizedException'));
        case 'newPassword':
          return Promise.resolve({
            nextStep: {
              signInStep: 'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED',
            },
          });
        case 'totpCode':
          return Promise.resolve({
            nextStep: { signInStep: 'CONFIRM_SIGN_IN_WITH_TOTP_CODE' },
          });
        case 'totpSetup':
          return Promise.resolve({
            nextStep: {
              signInStep: 'CONTINUE_SIGN_IN_WITH_TOTP_SETUP',
              totpSetupDetails: {
                sharedSecret: 'SECRETKEY234567',
                getSetupUri: (appName) => {
                  setupAppNames.push(appName);
                  return new URL(
                    `otpauth://totp/${appName}:setup?secret=SECRETKEY234567`
                  );
                },
              },
            },
          });
        case 'sms':
          return Promise.resolve({
            nextStep: { signInStep: 'CONFIRM_SIGN_IN_WITH_SMS_CODE' },
          });
        default:
          throw new Error(`Unknown step: ${step satisfies never}`);
      }
    },
    confirmSignIn: ({ challengeResponse }) => {
      switch (pending) {
        case 'newPassword':
          return challengeResponse.length >= 8
            ? done()
            : Promise.reject(cognitoError('InvalidPasswordException'));
        case 'totpCode':
        case 'totpSetup':
          return challengeResponse === '123456'
            ? done()
            : Promise.reject(cognitoError('CodeMismatchException'));
        case 'none':
          return Promise.reject(cognitoError('SignInException'));
        default:
          throw new Error(`Unknown pending step: ${pending satisfies never}`);
      }
    },
    signOut: () => Promise.resolve(),
    getCurrentUser: () =>
      Promise.resolve({
        username: 'temp@example.com',
        userId: 'temp@example.com',
      }),
    fetchUserAttributes: () => Promise.resolve({ name: 'Temp' }),
    fetchAuthSession: () =>
      Promise.resolve(
        signedIn
          ? {
              tokens: {
                accessToken: { payload: {} },
                idToken: { payload: {} },
              },
            }
          : {}
      ),
  };
};

const inputNamed = (name: string) => {
  const input = document.querySelector(`input[name="${name}"]`);
  if (!(input instanceof HTMLInputElement)) {
    throw new Error(`No input ${name}`);
  }
  return input;
};

const renderAdmin = (
  props: CognitoLoginPageProps = {},
  auth: CognitoAuthFunctions = fakeAuth()
) =>
  render(
    <TestMemoryRouter initialEntries={['/login']}>
      <Admin
        dataProvider={fakeRestProvider({ posts: [] })}
        authProvider={cognitoAuthProvider(auth)}
        loginPage={<CognitoLoginPage {...props} />}
        dashboard={() => <p>Dashboard</p>}
      >
        <Resource name="posts" list={() => <p>Posts</p>} />
      </Admin>
    </TestMemoryRouter>
  );

const type = (name: string, value: string) =>
  fireEvent.change(inputNamed(name), { target: { value } });

const verify = () =>
  fireEvent.click(screen.getByRole('button', { name: 'Verify and sign in' }));

const signIn = async (username: string, password: string) => {
  await screen.findByRole('button', { name: 'Sign in' });
  type('username', username);
  type('password', password);
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
};

describe('<CognitoLoginPage />', () => {
  it.each([
    ['email', 'Email', 'email', 'email', 'Incorrect email or password'],
    ['username', 'Username', 'text', 'text', 'Incorrect username or password'],
    [
      'phone',
      'Phone number',
      'tel',
      'tel',
      'Incorrect phone number or password',
    ],
  ] as const)(
    'asks for the %s the user signs in with',
    async (usernameType, label, inputType, inputMode, wrongCredentials) => {
      renderAdmin({ usernameType });
      await signIn('temp@example.com', 'wrong');

      expect(await screen.findByText(wrongCredentials)).toBeTruthy();
      expect(screen.getByLabelText(label, { exact: false })).toBe(
        inputNamed('username')
      );
      expect(inputNamed('username')).toMatchObject({
        type: inputType,
        inputMode,
        autocomplete: 'username',
      });
    }
  );

  it('hints at the phone number format only for phone sign-in', async () => {
    renderAdmin({ usernameType: 'phone' });
    expect(
      await screen.findByText('With the country code, e.g. +819012345678')
    ).toBeTruthy();
  });

  it('tells a step it has no screen for in the generic message by default', async () => {
    renderAdmin();
    await signIn('sms@example.com', 'password');

    expect(
      await screen.findByText(/CONFIRM_SIGN_IN_WITH_SMS_CODE/u)
    ).toBeTruthy();
  });

  it('tells a step it has no screen for in the app’s words', async () => {
    renderAdmin({
      renderUnsupportedStep: (signInStep) =>
        signInStep === 'CONFIRM_SIGN_IN_WITH_SMS_CODE'
          ? 'Sign in from the mobile app'
          : undefined,
    });
    await signIn('sms@example.com', 'password');

    expect(await screen.findByText('Sign in from the mobile app')).toBeTruthy();
  });

  it('asks for a new password after a temporary one, checks the confirmation, then signs in', async () => {
    renderAdmin();
    await signIn('temp@example.com', 'temporary');
    await screen.findByRole('heading', { name: 'Set a new password' });

    type('newPassword', 'long-enough');
    type('confirmation', 'long-enuogh');
    fireEvent.click(
      screen.getByRole('button', { name: 'Set password and sign in' })
    );
    expect(await screen.findByText('The passwords do not match')).toBeTruthy();
    expect(screen.queryByText(/The form is not valid/u)).toBeNull();

    type('confirmation', 'long-enough');
    fireEvent.click(
      screen.getByRole('button', { name: 'Set password and sign in' })
    );
    expect(await screen.findByText('Dashboard')).toBeTruthy();
  });

  it('asks for the authenticator code, checks its format, tells a wrong one, then signs in', async () => {
    renderAdmin();
    await signIn('totp@example.com', 'password');
    await screen.findByRole('heading', { name: 'Two-step verification' });
    expect(inputNamed('totpCode')).toMatchObject({
      inputMode: 'numeric',
      autocomplete: 'one-time-code',
    });

    type('totpCode', '12345');
    verify();
    expect(await screen.findByText('Enter the 6 digits')).toBeTruthy();

    type('totpCode', '000000');
    verify();
    expect(
      await screen.findByText(
        'Incorrect code. Enter the code your authenticator app shows now.'
      )
    ).toBeTruthy();

    type('totpCode', '123 456');
    verify();
    expect(await screen.findByText('Dashboard')).toBeTruthy();
  });

  it('goes back to the password from the authenticator code', async () => {
    renderAdmin();
    await signIn('totp@example.com', 'password');
    fireEvent.click(
      await screen.findByRole('button', { name: 'Back to sign in' })
    );

    expect(await screen.findByRole('button', { name: 'Sign in' })).toBeTruthy();
  });

  it.each([
    [{}, 'localhost'],
    [{ totpAppName: 'Example Admin' }, 'Example Admin'],
  ])(
    'adds an authenticator app with a QR code or its key, then signs in with its code (%o)',
    async (props, appName) => {
      const setupAppNames: Array<string> = [];
      renderAdmin(props, fakeAuth(setupAppNames));
      await signIn('setup@example.com', 'password');
      await screen.findByRole('heading', {
        name: 'Set up two-step verification',
      });

      expect(
        screen.getByTitle(
          'QR code that adds this account to an authenticator app'
        )
      ).toBeTruthy();
      expect(setupAppNames).toContain(appName);
      expect(screen.getByText('SECRETKEY234567')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Copy' })).toBeTruthy();

      type('totpCode', '123456');
      verify();
      expect(await screen.findByText('Dashboard')).toBeTruthy();
    }
  );

  it('shows the header on every step, and the sign-in footer under the password form only', async () => {
    renderAdmin({
      header: <p>Logo</p>,
      signInFooter: <p>Forgot your password? Ask your administrator.</p>,
    });
    expect(
      await screen.findByText('Forgot your password? Ask your administrator.')
    ).toBeTruthy();
    expect(screen.getByText('Logo')).toBeTruthy();

    await signIn('temp@example.com', 'temporary');
    await screen.findByRole('heading', { name: 'Set a new password' });

    expect(screen.getByText('Logo')).toBeTruthy();
    expect(
      screen.queryByText('Forgot your password? Ask your administrator.')
    ).toBeNull();
  });

  it('checks an email before asking Cognito, without the form-wide toast', async () => {
    renderAdmin();
    await signIn('temp', 'temporary');

    expect(await screen.findByText('Must be a valid email')).toBeTruthy();
    expect(screen.queryByText(/The form is not valid/u)).toBeNull();
  });
});
