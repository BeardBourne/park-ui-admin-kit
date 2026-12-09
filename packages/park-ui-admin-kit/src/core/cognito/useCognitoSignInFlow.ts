import { useLogin } from 'ra-core';
import { useState } from 'react';
import type { CognitoTotpSetupDetails } from './authFunctions';
import type {
  CognitoCredentials,
  CognitoLoginParams,
  CognitoNewPassword,
  CognitoTotpCode,
} from './cognitoAuthProvider';
import {
  type CognitoSignInFailure,
  newPasswordFailureOf,
  signInFailureOf,
  totpFailureOf,
} from './failure';
import { CognitoNextStepError } from './nextStep';

/**
 * The screen the user is on; once Cognito answers `DONE`, `useLogin` redirects away. A step supported later (SMS or
 * email code, …) is one more variant here and in {@link CognitoNextStep}.
 */
export type CognitoSignInState =
  | { readonly step: 'signIn' }
  | {
      readonly step: 'newPassword';
      readonly missingAttributes: ReadonlyArray<string>;
    }
  | { readonly step: 'totpCode' }
  | {
      readonly step: 'totpSetup';
      readonly totpSetupDetails: CognitoTotpSetupDetails;
    };

type Flow = {
  readonly state: CognitoSignInState;
  readonly failure: CognitoSignInFailure | undefined;
  readonly pending: boolean;
};

const initialFlow: Flow = {
  state: { step: 'signIn' },
  failure: undefined,
  pending: false,
};

const afterRejection = (
  state: CognitoSignInState,
  error: unknown,
  failureOf: (error: unknown) => CognitoSignInFailure
): Flow => {
  if (!(error instanceof CognitoNextStepError)) {
    const failure = failureOf(error);
    return {
      state:
        failure.reason === 'sessionExpired' ||
        failure.reason === 'signInExpired'
          ? { step: 'signIn' }
          : state,
      failure,
      pending: false,
    };
  }
  const { nextStep } = error;
  switch (nextStep.step) {
    case 'newPassword':
      return {
        state: {
          step: 'newPassword',
          missingAttributes: nextStep.missingAttributes,
        },
        failure: undefined,
        pending: false,
      };
    case 'totpCode':
    case 'totpSetup':
      return { state: nextStep, failure: undefined, pending: false };
    case 'unsupported':
      return {
        state: { step: 'signIn' },
        failure: { reason: 'unsupportedStep', signInStep: nextStep.signInStep },
        pending: false,
      };
    default:
      throw new Error(`Unknown next step: ${nextStep satisfies never}`);
  }
};

/**
 * Drives a sign-in page through Cognito's steps over a {@link cognitoAuthProvider}: the password, then a new password
 * when the user signed in with a temporary one, and the TOTP code of an authenticator app, adding the app first when
 * the user has none. Steps chain in whatever order Cognito asks for them. Each step goes through ra-core's `useLogin`, so the redirect after
 * signing in is react-admin's own. Failures land in `failure`; the returned functions never reject.
 */
export const useCognitoSignInFlow = ({
  redirectTo,
}: { readonly redirectTo?: string } = {}) => {
  const login = useLogin();
  const [flow, setFlow] = useState<Flow>(initialFlow);

  const submit = (
    params: CognitoLoginParams,
    failureOf: (error: unknown) => CognitoSignInFailure
  ): Promise<void> => {
    setFlow(({ state }) => ({ state, failure: undefined, pending: true }));
    return login(params, redirectTo).then(
      () =>
        setFlow(({ state }) => ({ state, failure: undefined, pending: false })),
      (error: unknown) =>
        setFlow(({ state }) => afterRejection(state, error, failureOf))
    );
  };

  return {
    ...flow,
    signIn: (credentials: CognitoCredentials) =>
      submit(credentials, signInFailureOf),
    submitNewPassword: (newPassword: CognitoNewPassword) =>
      submit(newPassword, newPasswordFailureOf),
    /** On the `totpCode` and the `totpSetup` step. */
    submitTotpCode: (totpCode: CognitoTotpCode) =>
      submit(totpCode, totpFailureOf),
    /** Back to the password, e.g. to sign in as someone else instead of setting a new password or entering a code. */
    restart: () => setFlow(initialFlow),
  };
};
