// The slice of `aws-amplify/auth` the provider calls, written structurally so this package never imports Amplify:
// apps pass the real module (`import * as auth from 'aws-amplify/auth'`), tests and demos an in-memory fake.

/** Every `nextStep.signInStep` Amplify v6 answers with. */
export type CognitoSignInStepName =
  | 'DONE'
  | 'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED'
  | 'CONFIRM_SIGN_IN_WITH_CUSTOM_CHALLENGE'
  | 'CONTINUE_SIGN_IN_WITH_MFA_SELECTION'
  | 'CONTINUE_SIGN_IN_WITH_MFA_SETUP_SELECTION'
  | 'CONFIRM_SIGN_IN_WITH_SMS_CODE'
  | 'CONFIRM_SIGN_IN_WITH_TOTP_CODE'
  | 'CONFIRM_SIGN_IN_WITH_EMAIL_CODE'
  | 'CONTINUE_SIGN_IN_WITH_TOTP_SETUP'
  | 'CONTINUE_SIGN_IN_WITH_EMAIL_SETUP'
  | 'CONTINUE_SIGN_IN_WITH_FIRST_FACTOR_SELECTION'
  | 'CONFIRM_SIGN_IN_WITH_PASSWORD'
  | 'CONFIRM_SIGN_UP'
  | 'RESET_PASSWORD';

type NewPasswordRequiredStepName = 'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED';

type TotpSetupStepName = 'CONTINUE_SIGN_IN_WITH_TOTP_SETUP';

/** What an authenticator app needs to add the account. */
export type CognitoTotpSetupDetails = {
  readonly sharedSecret: string;
  /** The `otpauth://` URI to show as a QR code; `accountName` defaults to the username signing in. */
  readonly getSetupUri: (appName: string, accountName?: string) => URL;
};

export type CognitoSignInOutput = {
  readonly nextStep:
    | {
        readonly signInStep: NewPasswordRequiredStepName;
        readonly missingAttributes?: ReadonlyArray<string>;
      }
    | {
        readonly signInStep: TotpSetupStepName;
        readonly totpSetupDetails: CognitoTotpSetupDetails;
      }
    | {
        readonly signInStep: Exclude<
          CognitoSignInStepName,
          NewPasswordRequiredStepName | TotpSetupStepName
        >;
      };
};

export type CognitoUserAttributes = Readonly<Partial<Record<string, string>>>;

type CognitoJwt = { readonly payload: Readonly<Record<string, unknown>> };

export type CognitoAuthSession = {
  readonly tokens?: {
    readonly idToken?: CognitoJwt;
    readonly accessToken: CognitoJwt;
  };
};

export type CognitoCurrentUser = {
  readonly username: string;
  readonly userId: string;
};

export type CognitoAuthFunctions = {
  readonly signIn: (input: {
    username: string;
    password: string;
  }) => Promise<CognitoSignInOutput>;
  readonly confirmSignIn: (input: {
    challengeResponse: string;
    options?: { userAttributes?: CognitoUserAttributes };
  }) => Promise<CognitoSignInOutput>;
  readonly signOut: (input?: { global: boolean }) => Promise<void>;
  readonly getCurrentUser: () => Promise<CognitoCurrentUser>;
  readonly fetchAuthSession: () => Promise<CognitoAuthSession>;
  readonly fetchUserAttributes: () => Promise<CognitoUserAttributes>;
};
