import type { AuthProvider, UserIdentity } from 'ra-core';
import { z } from 'zod';
import type {
  CognitoAuthFunctions,
  CognitoCurrentUser,
  CognitoSignInOutput,
  CognitoUserAttributes,
} from './authFunctions';
import { CognitoNextStepError, nextStepOf } from './nextStep';

export type CognitoCredentials = {
  readonly username: string;
  readonly password: string;
};

export type CognitoNewPassword = {
  readonly newPassword: string;
  /** Values for the step's `missingAttributes`. */
  readonly userAttributes?: Readonly<Record<string, string>>;
};

/** The code of the user's authenticator app, to sign in with or to finish adding the app. */
export type CognitoTotpCode = { readonly totpCode: string };

/**
 * `login` takes the password the user signs in with, or, after a {@link CognitoNextStepError}, the new password or the
 * authenticator code.
 */
export type CognitoLoginParams =
  | CognitoCredentials
  | CognitoNewPassword
  | CognitoTotpCode;

const LoginParams = z.union([
  z.object({ username: z.string(), password: z.string() }),
  z.object({
    newPassword: z.string(),
    userAttributes: z.record(z.string(), z.string()).optional(),
  }),
  z.object({ totpCode: z.string() }),
]);

const CognitoGroups = z.array(z.string()).catch([]);

const HttpStatus = z.object({ status: z.number() });

export type CognitoAuthProviderOptions = {
  /** Statuses on which `checkError` signs the user out. Default `[401, 403]`. */
  readonly signOutOnStatus?: ReadonlyArray<number>;
  /** Default: `userId`, with the `name` attribute (else `email`, else the username) and `picture`. */
  readonly identityOf?: (source: {
    readonly user: CognitoCurrentUser;
    readonly attributes: CognitoUserAttributes;
  }) => UserIdentity;
  /** From the ID token's claims. Default: the `cognito:groups` claim, `[]` without a session. */
  readonly permissionsOf?: (
    idTokenClaims: Readonly<Record<string, unknown>>
  ) => unknown;
  /** Revoke the user's tokens on every device at logout, not just forget them here. */
  readonly globalSignOut?: boolean;
};

export type CognitoAuthProvider = AuthProvider & {
  readonly login: (params: CognitoLoginParams) => Promise<void>;
  readonly completeNewPassword: (params: CognitoNewPassword) => Promise<void>;
  /** Answers the `totpCode` and the `totpSetup` step alike. */
  readonly confirmTotp: (params: CognitoTotpCode) => Promise<void>;
};

const defaultIdentityOf: NonNullable<
  CognitoAuthProviderOptions['identityOf']
> = ({ user, attributes }) => ({
  id: user.userId,
  fullName: attributes.name ?? attributes.email ?? user.username,
  ...(attributes.picture === undefined ? {} : { avatar: attributes.picture }),
});

const defaultPermissionsOf: NonNullable<
  CognitoAuthProviderOptions['permissionsOf']
> = (claims) => CognitoGroups.parse(claims['cognito:groups']);

const signedIn = (output: CognitoSignInOutput): Promise<void> => {
  const next = nextStepOf(output);
  switch (next.step) {
    case 'done':
      return Promise.resolve();
    case 'newPassword':
    case 'totpCode':
    case 'totpSetup':
    case 'unsupported':
      return Promise.reject(new CognitoNextStepError(next));
    default:
      throw new Error(`Unknown next step: ${next satisfies never}`);
  }
};

/**
 * A react-admin authProvider for a Cognito user pool, over Amplify v6's auth functions:
 *
 * ```ts
 * import * as auth from 'aws-amplify/auth';
 * const authProvider = cognitoAuthProvider(auth);
 * ```
 *
 * Amplify keeps the half-finished sign-in itself, so the provider holds no state. Every step's answer goes through the
 * same next-step logic, so steps chain (a new password, then adding an authenticator app).
 */
export const cognitoAuthProvider = (
  auth: CognitoAuthFunctions,
  {
    signOutOnStatus = [401, 403],
    identityOf = defaultIdentityOf,
    permissionsOf = defaultPermissionsOf,
    globalSignOut = false,
  }: CognitoAuthProviderOptions = {}
): CognitoAuthProvider => {
  // Amplify refuses a sign-in over a live session, which a user reaching the login page with one would hit.
  const signInFresh = (credentials: CognitoCredentials) =>
    auth
      .signIn(credentials)
      .catch((error: unknown) =>
        error instanceof Error &&
        error.name === 'UserAlreadyAuthenticatedException'
          ? auth.signOut().then(() => auth.signIn(credentials))
          : Promise.reject(error)
      );

  const completeNewPassword = ({
    newPassword,
    userAttributes,
  }: CognitoNewPassword) =>
    auth
      .confirmSignIn({
        challengeResponse: newPassword,
        ...(userAttributes === undefined
          ? {}
          : { options: { userAttributes } }),
      })
      .then(signedIn);

  const confirmTotp = ({ totpCode }: CognitoTotpCode) =>
    auth.confirmSignIn({ challengeResponse: totpCode }).then(signedIn);

  const idTokenClaims = () =>
    auth.fetchAuthSession().then(
      ({ tokens }) => tokens?.idToken?.payload,
      () => undefined
    );

  return {
    login: (params: unknown) => {
      const parsed = LoginParams.parse(params);
      return 'newPassword' in parsed
        ? completeNewPassword(parsed)
        : 'totpCode' in parsed
          ? confirmTotp(parsed)
          : signInFresh(parsed).then(signedIn);
    },
    completeNewPassword,
    confirmTotp,
    logout: () => auth.signOut(globalSignOut ? { global: true } : undefined),
    checkAuth: () =>
      auth
        .fetchAuthSession()
        .then(({ tokens }) =>
          tokens === undefined
            ? Promise.reject(new Error('ra.auth.auth_check_error'))
            : undefined
        ),
    checkError: (error: unknown) => {
      const status = HttpStatus.safeParse(error);
      return status.success && signOutOnStatus.includes(status.data.status)
        ? Promise.reject(new Error('ra.notification.logged_out'))
        : Promise.resolve();
    },
    getIdentity: () =>
      Promise.all([auth.getCurrentUser(), auth.fetchUserAttributes()]).then(
        ([user, attributes]) => identityOf({ user, attributes })
      ),
    getPermissions: () =>
      idTokenClaims().then((claims) =>
        claims === undefined ? [] : permissionsOf(claims)
      ),
  };
};
