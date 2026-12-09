import type {
  CognitoAuthFunctions,
  CognitoAuthSession,
  CognitoSignInOutput,
} from '../src/core/cognito';
import { css } from 'park-ui-admin-kit/css';
import { findKey } from 'es-toolkit';
import { usePermissions } from 'ra-core';
import { z } from 'zod';
import { CognitoLoginPage, type CognitoUsernameType } from '../src/cognito';

// An in-memory stand-in for `aws-amplify/auth`, so the Cognito sign-in runs without a user pool. Each user signs in
// with their email, username or phone number, as a pool with those aliases does:
//   ada@example.com  / ada  / +15555550100  / password123  signs in straight away.
//   new@example.com  / new  / +15555550101  / temporary1   was given a temporary password, so Cognito asks for a new
//                                                          one (8+ characters).
//   totp@example.com / totp / +15555550102  / password123  has an authenticator app (TOTP MFA): the code is 123456.
//   setup@example.com / setup / +15555550103 / password123 must add an authenticator app first; then the code is
//                                                          123456 too.
//   sms@example.com  / sms  / +15555550104  / password123  has SMS MFA, which the page has no screen for.
type DemoUser = {
  readonly username: string;
  readonly phone: string;
  readonly password: string;
  readonly nextStep: 'none' | 'newPassword' | 'totp' | 'totpSetup' | 'sms';
  readonly name: string;
  readonly groups: ReadonlyArray<string>;
};

const initialUsers: Readonly<Record<string, DemoUser>> = {
  'ada@example.com': {
    username: 'ada',
    phone: '+15555550100',
    password: 'password123',
    nextStep: 'none',
    name: 'Ada Lovelace',
    groups: ['admin'],
  },
  'new@example.com': {
    username: 'new',
    phone: '+15555550101',
    password: 'temporary1',
    nextStep: 'newPassword',
    name: 'New Member',
    groups: ['editor'],
  },
  'totp@example.com': {
    username: 'totp',
    phone: '+15555550102',
    password: 'password123',
    nextStep: 'totp',
    name: 'Tim Otp',
    groups: ['editor'],
  },
  'setup@example.com': {
    username: 'setup',
    phone: '+15555550103',
    password: 'password123',
    nextStep: 'totpSetup',
    name: 'Seth Up',
    groups: ['editor'],
  },
  'sms@example.com': {
    username: 'sms',
    phone: '+15555550104',
    password: 'password123',
    nextStep: 'sms',
    name: 'Sam Smith',
    groups: ['editor'],
  },
};

const demoTotpCode = '123456';
const demoTotpSecret = 'DEMOSECRETDEMOSECRET234567';

const signInOutputOf = (
  user: DemoUser,
  username: string
): CognitoSignInOutput => {
  switch (user.nextStep) {
    case 'none':
      return { nextStep: { signInStep: 'DONE' } };
    case 'newPassword':
      return {
        nextStep: { signInStep: 'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED' },
      };
    case 'totp':
      return { nextStep: { signInStep: 'CONFIRM_SIGN_IN_WITH_TOTP_CODE' } };
    case 'totpSetup':
      return {
        nextStep: {
          signInStep: 'CONTINUE_SIGN_IN_WITH_TOTP_SETUP',
          totpSetupDetails: {
            sharedSecret: demoTotpSecret,
            getSetupUri: (appName, accountName = username) =>
              new URL(
                `otpauth://totp/${encodeURIComponent(appName)}:${encodeURIComponent(accountName)}?secret=${demoTotpSecret}&issuer=${encodeURIComponent(appName)}`
              ),
          },
        },
      };
    case 'sms':
      return { nextStep: { signInStep: 'CONFIRM_SIGN_IN_WITH_SMS_CODE' } };
    default:
      throw new Error(`Unknown nextStep: ${user.nextStep satisfies never}`);
  }
};

type Session =
  | { readonly kind: 'none' }
  | {
      readonly kind: 'newPassword' | 'totp' | 'totpSetup';
      readonly username: string;
    }
  | { readonly kind: 'signedIn'; readonly username: string };

const sessionAfter = (user: DemoUser, username: string): Session => {
  switch (user.nextStep) {
    case 'none':
      return { kind: 'signedIn', username };
    case 'newPassword':
      return { kind: 'newPassword', username };
    case 'totp':
    case 'totpSetup':
      return { kind: user.nextStep, username };
    case 'sms':
      return { kind: 'none' };
    default:
      throw new Error(`Unknown nextStep: ${user.nextStep satisfies never}`);
  }
};

const authError = (name: string, message: string) =>
  Object.assign(new Error(message), { name });

// A round trip's worth of delay, so the pending state shows.
const later = <T,>(answer: () => T) =>
  new Promise<T>((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(answer());
      } catch (error) {
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    }, 300);
  });

const fakeAuth = (): CognitoAuthFunctions => {
  let users = initialUsers;
  let session: Session = { kind: 'none' };

  const emailOf = (username: string) =>
    findKey(
      users,
      (user, email) =>
        email === username ||
        user.username === username ||
        user.phone === username
    );
  const userOf = (username: string) => {
    const email = emailOf(username);
    const user = email === undefined ? undefined : users[email];
    if (user === undefined) {
      throw authError(
        'NotAuthorizedException',
        'Incorrect username or password.'
      );
    }
    return user;
  };
  const signedIn = () => {
    if (session.kind !== 'signedIn') {
      throw authError(
        'UserUnAuthenticatedException',
        'User needs to be authenticated.'
      );
    }
    return { username: session.username, user: userOf(session.username) };
  };
  const tokensOf = (username: string): CognitoAuthSession['tokens'] => ({
    accessToken: { payload: { sub: username } },
    idToken: {
      payload: { sub: username, 'cognito:groups': userOf(username).groups },
    },
  });

  return {
    signIn: ({ username, password }) =>
      later((): CognitoSignInOutput => {
        if (session.kind === 'signedIn') {
          throw authError(
            'UserAlreadyAuthenticatedException',
            'There is already a signed in user.'
          );
        }
        const user = userOf(username);
        if (user.password !== password) {
          throw authError(
            'NotAuthorizedException',
            'Incorrect username or password.'
          );
        }
        session = sessionAfter(user, emailOf(username) ?? username);
        return signInOutputOf(user, username);
      }),
    confirmSignIn: ({ challengeResponse }) =>
      later((): CognitoSignInOutput => {
        if (session.kind === 'none' || session.kind === 'signedIn') {
          throw authError(
            'SignInException',
            'An error occurred during the sign in process.'
          );
        }
        if (session.kind !== 'newPassword') {
          if (challengeResponse !== demoTotpCode) {
            throw authError(
              'CodeMismatchException',
              'Invalid code received for user'
            );
          }
          const { username } = session;
          users = {
            ...users,
            [username]: { ...userOf(username), nextStep: 'totp' },
          };
          session = { kind: 'signedIn', username };
          return { nextStep: { signInStep: 'DONE' } };
        }
        if (challengeResponse.length < 8) {
          throw authError(
            'InvalidPasswordException',
            'Password not long enough.'
          );
        }
        const { username } = session;
        users = {
          ...users,
          [username]: {
            ...userOf(username),
            password: challengeResponse,
            nextStep: 'none',
          },
        };
        session = { kind: 'signedIn', username };
        return { nextStep: { signInStep: 'DONE' } };
      }),
    signOut: () =>
      later(() => {
        session = { kind: 'none' };
      }),
    getCurrentUser: () =>
      later(() => ({
        username: signedIn().username,
        userId: signedIn().username,
      })),
    fetchUserAttributes: () =>
      later(() => ({ email: signedIn().username, name: signedIn().user.name })),
    fetchAuthSession: () =>
      later(() =>
        session.kind === 'signedIn'
          ? { tokens: tokensOf(session.username) }
          : {}
      ),
  };
};

export const demoAuth = fakeAuth();

const dashboard = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
  p: '6',
});

/** The groups `getPermissions` read from the ID token. */
export function CognitoDashboard() {
  const { permissions } = usePermissions<ReadonlyArray<string>>();
  return (
    <div className={dashboard}>
      <h1 className={css({ fontSize: 'xl', fontWeight: 'semibold' })}>
        Signed in through Cognito
      </h1>
      <p>Groups from the ID token: {permissions?.join(', ') ?? '…'}</p>
    </div>
  );
}

const UsernameType = z.literal(['email', 'username', 'phone']).catch('email');

const usernameTypes: ReadonlyArray<CognitoUsernameType> = [
  'email',
  'username',
  'phone',
];

const switcher = css({
  display: 'flex',
  gap: '3',
  insetInlineStart: '4',
  position: 'fixed',
  textStyle: 'sm',
  top: '4',
});
const current = css({ fontWeight: 'semibold' });
const link = css({
  color: 'colorPalette.plain.fg',
  textDecoration: 'underline',
});

const unsupportedStepMessage = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
});

/** `CognitoLoginPage` with the `usernameType` from `?usernameType=`, and an app's own words for SMS MFA. */
export function DemoLoginPage() {
  const usernameType = UsernameType.parse(
    new URLSearchParams(window.location.search).get('usernameType')
  );
  return (
    <>
      <nav className={switcher} aria-label="Sign in with">
        {usernameTypes.map((type) =>
          type === usernameType ? (
            <span key={type} className={current} aria-current="page">
              {type}
            </span>
          ) : (
            <a key={type} className={link} href={`?usernameType=${type}`}>
              {type}
            </a>
          )
        )}
      </nav>
      <CognitoLoginPage
        usernameType={usernameType}
        renderUnsupportedStep={(signInStep) =>
          signInStep === 'CONFIRM_SIGN_IN_WITH_SMS_CODE' ? (
            <div className={unsupportedStepMessage}>
              <strong>SMS sign-in is not available here yet.</strong>
              <span>
                Sign in from the mobile app, or ask your administrator to switch
                your account to an authenticator app.
              </span>
            </div>
          ) : undefined
        }
      />
    </>
  );
}
