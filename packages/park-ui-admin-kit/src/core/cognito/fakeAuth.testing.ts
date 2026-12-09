import type {
  CognitoAuthFunctions,
  CognitoAuthSession,
  CognitoSignInOutput,
} from './authFunctions';

type FakeUser = {
  readonly password: string;
  readonly mustChangePassword?: boolean;
  /** TOTP MFA: `enrolled` asks for the code, `setupRequired` to add an authenticator app first. */
  readonly totp?: 'enrolled' | 'setupRequired';
  readonly attributes: Readonly<Record<string, string>>;
  readonly groups?: ReadonlyArray<string>;
};

type Users = Readonly<Record<string, FakeUser>>;

type Session =
  | { readonly kind: 'none' }
  | {
      readonly kind: 'newPassword' | 'totpCode' | 'totpSetup';
      readonly username: string;
    }
  | { readonly kind: 'signedIn'; readonly username: string };

/** The one code the fake's authenticator apps ever show. */
export const fakeTotpCode = '123456';

const fakeTotpSecret = 'FAKESECRET234567';

const authError = (name: string, message: string) =>
  Object.assign(new Error(message), { name });

const userOf = (users: Users, username: string) => {
  const user = users[username];
  if (user === undefined) {
    throw authError('UserNotFoundException', 'User does not exist.');
  }
  return user;
};

const signedInUsername = (session: Session) => {
  if (session.kind !== 'signedIn') {
    throw authError(
      'UserUnAuthenticatedException',
      'User needs to be authenticated to call this API.'
    );
  }
  return session.username;
};

// As Amplify builds it.
const setupUriOf =
  (username: string) =>
  (appName: string, accountName = username) =>
    new URL(
      `otpauth://totp/${encodeURIComponent(appName)}:${encodeURIComponent(accountName)}?secret=${fakeTotpSecret}&issuer=${encodeURIComponent(appName)}`
    );

const outputAfterPassword = (
  user: FakeUser,
  username: string
): CognitoSignInOutput => {
  switch (user.totp) {
    case undefined:
      return { nextStep: { signInStep: 'DONE' } };
    case 'enrolled':
      return { nextStep: { signInStep: 'CONFIRM_SIGN_IN_WITH_TOTP_CODE' } };
    case 'setupRequired':
      return {
        nextStep: {
          signInStep: 'CONTINUE_SIGN_IN_WITH_TOTP_SETUP',
          totpSetupDetails: {
            sharedSecret: fakeTotpSecret,
            getSetupUri: setupUriOf(username),
          },
        },
      };
    default:
      throw new Error(`Unknown totp: ${user.totp satisfies never}`);
  }
};

const signInOutputOf = (
  user: FakeUser,
  username: string
): CognitoSignInOutput =>
  user.mustChangePassword === true
    ? {
        nextStep: {
          signInStep: 'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED',
          missingAttributes: [],
        },
      }
    : outputAfterPassword(user, username);

const sessionAfter = (
  { nextStep }: CognitoSignInOutput,
  username: string
): Session =>
  nextStep.signInStep === 'DONE'
    ? { kind: 'signedIn', username }
    : nextStep.signInStep === 'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED'
      ? { kind: 'newPassword', username }
      : nextStep.signInStep === 'CONFIRM_SIGN_IN_WITH_TOTP_CODE'
        ? { kind: 'totpCode', username }
        : nextStep.signInStep === 'CONTINUE_SIGN_IN_WITH_TOTP_SETUP'
          ? { kind: 'totpSetup', username }
          : { kind: 'none' };

const authSessionOf = (users: Users, session: Session): CognitoAuthSession =>
  session.kind === 'signedIn'
    ? {
        tokens: {
          accessToken: { payload: {} },
          idToken: {
            payload: {
              sub: `id-${session.username}`,
              'cognito:groups': userOf(users, session.username).groups,
            },
          },
        },
      }
    : {};

/** Amplify's auth functions over in-memory users, failing with Cognito's exception names. */
export const fakeCognitoAuth = (
  initialUsers: Users
): CognitoAuthFunctions & {
  readonly passwordOf: (username: string) => string | undefined;
  readonly totpOf: (username: string) => FakeUser['totp'];
} => {
  let users = initialUsers;
  let session: Session = { kind: 'none' };

  return {
    passwordOf: (username) => users[username]?.password,
    totpOf: (username) => users[username]?.totp,
    signIn: ({ username, password }) =>
      Promise.resolve().then(() => {
        if (session.kind === 'signedIn') {
          throw authError(
            'UserAlreadyAuthenticatedException',
            'There is already a signed in user.'
          );
        }
        const user = userOf(users, username);
        if (user.password !== password) {
          throw authError(
            'NotAuthorizedException',
            'Incorrect username or password.'
          );
        }
        const output = signInOutputOf(user, username);
        session = sessionAfter(output, username);
        return output;
      }),
    confirmSignIn: ({ challengeResponse }) =>
      Promise.resolve().then((): CognitoSignInOutput => {
        switch (session.kind) {
          case 'newPassword': {
            if (challengeResponse.length < 8) {
              throw authError(
                'InvalidPasswordException',
                'Password does not conform to policy.'
              );
            }
            const { username } = session;
            const user: FakeUser = {
              ...userOf(users, username),
              password: challengeResponse,
              mustChangePassword: false,
            };
            users = { ...users, [username]: user };
            const output = outputAfterPassword(user, username);
            session = sessionAfter(output, username);
            return output;
          }
          case 'totpCode':
          case 'totpSetup': {
            if (challengeResponse !== fakeTotpCode) {
              throw session.kind === 'totpCode'
                ? authError(
                    'CodeMismatchException',
                    'Invalid code received for user'
                  )
                : authError('EnableSoftwareTokenMFAException', 'Code mismatch');
            }
            const { username } = session;
            users = {
              ...users,
              [username]: { ...userOf(users, username), totp: 'enrolled' },
            };
            session = { kind: 'signedIn', username };
            return { nextStep: { signInStep: 'DONE' } };
          }
          case 'none':
          case 'signedIn':
            throw authError(
              'SignInException',
              'An error occurred during the sign in process.'
            );
          default:
            throw new Error(`Unknown session: ${session satisfies never}`);
        }
      }),
    signOut: () =>
      Promise.resolve().then(() => {
        session = { kind: 'none' };
      }),
    getCurrentUser: () =>
      Promise.resolve().then(() => {
        const username = signedInUsername(session);
        return { username, userId: `id-${username}` };
      }),
    fetchUserAttributes: () =>
      Promise.resolve().then(
        () => userOf(users, signedInUsername(session)).attributes
      ),
    fetchAuthSession: () =>
      Promise.resolve().then(() => authSessionOf(users, session)),
  };
};
