import type { UnsupportedCognitoSignInStep } from './nextStep';

export type CognitoSignInFailure =
  | {
      readonly reason:
        | 'wrongCredentials'
        | 'temporaryPasswordExpired'
        | 'passwordResetRequired'
        | 'tooManyAttempts'
        | 'invalidPassword'
        /** The time to set a new password ran out, or the page lost the sign-in: sign in again. */
        | 'sessionExpired'
        /** The code is not the one the authenticator app shows now. */
        | 'wrongCode'
        /** The time to enter or set up the authenticator code ran out, or the page lost the sign-in: sign in again. */
        | 'signInExpired'
        | 'failed';
    }
  | {
      readonly reason: 'unsupportedStep';
      readonly signInStep: UnsupportedCognitoSignInStep;
    };

// Amplify's AuthError carries Cognito's exception name as `name`; matching on it keeps Amplify out of this package.
const nameOf = (error: unknown) => (error instanceof Error ? error.name : '');

/**
 * An unknown user and a wrong password fail alike, as Cognito answers with `preventUserExistenceErrors`. Cognito
 * tells an expired temporary password only in the message.
 *
 * @package
 */
export const signInFailureOf = (error: unknown): CognitoSignInFailure => {
  switch (nameOf(error)) {
    case 'NotAuthorizedException':
      return error instanceof Error &&
        /temporary password has expired/iu.test(error.message)
        ? { reason: 'temporaryPasswordExpired' }
        : { reason: 'wrongCredentials' };
    case 'UserNotFoundException':
      return { reason: 'wrongCredentials' };
    case 'PasswordResetRequiredException':
      return { reason: 'passwordResetRequired' };
    case 'LimitExceededException':
    case 'TooManyRequestsException':
    case 'TooManyFailedAttemptsException':
      return { reason: 'tooManyAttempts' };
    default:
      return { reason: 'failed' };
  }
};

/** @package */
export const newPasswordFailureOf = (error: unknown): CognitoSignInFailure => {
  switch (nameOf(error)) {
    // The pool's password policy, or a password that starts or ends with a space.
    case 'InvalidPasswordException':
    case 'InvalidParameterException':
      return { reason: 'invalidPassword' };
    case 'NotAuthorizedException':
    case 'SignInException':
      return { reason: 'sessionExpired' };
    case 'LimitExceededException':
    case 'TooManyRequestsException':
      return { reason: 'tooManyAttempts' };
    default:
      return { reason: 'failed' };
  }
};

/** @package */
export const totpFailureOf = (error: unknown): CognitoSignInFailure => {
  switch (nameOf(error)) {
    // Cognito answers a wrong first code at setup with `EnableSoftwareTokenMFAException`, a malformed one with
    // `InvalidParameterException` and a code used once already with `ExpiredCodeException`.
    case 'CodeMismatchException':
    case 'EnableSoftwareTokenMFAException':
    case 'InvalidParameterException':
    case 'ExpiredCodeException':
      return { reason: 'wrongCode' };
    case 'NotAuthorizedException':
    case 'SignInException':
      return { reason: 'signInExpired' };
    case 'LimitExceededException':
    case 'TooManyRequestsException':
    case 'TooManyFailedAttemptsException':
      return { reason: 'tooManyAttempts' };
    default:
      return { reason: 'failed' };
  }
};
