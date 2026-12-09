import type {
  CognitoSignInOutput,
  CognitoSignInStepName,
  CognitoTotpSetupDetails,
} from './authFunctions';

/**
 * Steps this package has no screen for yet. Supporting one later means a new {@link CognitoNextStep} variant and
 * moving its case in {@link nextStepOf}; nothing else changes shape.
 */
export type UnsupportedCognitoSignInStep = Exclude<
  CognitoSignInStepName,
  | 'DONE'
  | 'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED'
  | 'CONFIRM_SIGN_IN_WITH_TOTP_CODE'
  | 'CONTINUE_SIGN_IN_WITH_TOTP_SETUP'
>;

export type CognitoNextStep =
  | { readonly step: 'done' }
  | {
      readonly step: 'newPassword';
      /** Required attributes the user has no value for yet, sent along with the new password. */
      readonly missingAttributes: ReadonlyArray<string>;
    }
  /** The code the user's authenticator app shows now. */
  | { readonly step: 'totpCode' }
  /** TOTP MFA is required but the user has no authenticator yet: add one, then enter its first code. */
  | {
      readonly step: 'totpSetup';
      readonly totpSetupDetails: CognitoTotpSetupDetails;
    }
  | {
      readonly step: 'unsupported';
      readonly signInStep: UnsupportedCognitoSignInStep;
    };

export type PendingCognitoStep = Exclude<CognitoNextStep, { step: 'done' }>;

/** @package */
export const nextStepOf = ({
  nextStep,
}: CognitoSignInOutput): CognitoNextStep => {
  switch (nextStep.signInStep) {
    case 'DONE':
      return { step: 'done' };
    case 'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED':
      return {
        step: 'newPassword',
        missingAttributes: nextStep.missingAttributes ?? [],
      };
    case 'CONFIRM_SIGN_IN_WITH_TOTP_CODE':
      return { step: 'totpCode' };
    case 'CONTINUE_SIGN_IN_WITH_TOTP_SETUP':
      return { step: 'totpSetup', totpSetupDetails: nextStep.totpSetupDetails };
    case 'CONFIRM_SIGN_IN_WITH_CUSTOM_CHALLENGE':
    case 'CONTINUE_SIGN_IN_WITH_MFA_SELECTION':
    case 'CONTINUE_SIGN_IN_WITH_MFA_SETUP_SELECTION':
    case 'CONFIRM_SIGN_IN_WITH_SMS_CODE':
    case 'CONFIRM_SIGN_IN_WITH_EMAIL_CODE':
    case 'CONTINUE_SIGN_IN_WITH_EMAIL_SETUP':
    case 'CONTINUE_SIGN_IN_WITH_FIRST_FACTOR_SELECTION':
    case 'CONFIRM_SIGN_IN_WITH_PASSWORD':
    case 'CONFIRM_SIGN_UP':
    case 'RESET_PASSWORD':
      return { step: 'unsupported', signInStep: nextStep.signInStep };
    default:
      throw new Error(`Unknown sign-in step: ${nextStep satisfies never}`);
  }
};

/**
 * What `login`, `completeNewPassword` and `confirmTotp` reject with when Cognito wants another step before the user is signed in.
 * Rejecting, not resolving, keeps ra-core's `useLogin` from redirecting as if the sign-in were over.
 */
export class CognitoNextStepError extends Error {
  override readonly name = 'CognitoNextStepError';
  readonly nextStep: PendingCognitoStep;

  constructor(nextStep: PendingCognitoStep) {
    super(`Cognito asks for another sign-in step: ${nextStep.step}`);
    this.nextStep = nextStep;
  }
}
