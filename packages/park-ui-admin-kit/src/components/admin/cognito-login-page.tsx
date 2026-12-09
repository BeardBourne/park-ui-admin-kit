import {
  type CognitoSignInFailure,
  type CognitoSignInState,
  type UnsupportedCognitoSignInStep,
  useCognitoSignInFlow,
} from '../../core/cognito';
import { css } from 'park-ui-admin-kit/css';
import { email, Form, required, useTranslate } from 'ra-core';
import type { ReactNode } from 'react';
import { z } from 'zod';
import * as Alert from '../ui/alert';
import { Button } from '../ui/button';
import { TotpCodeForm, TotpSetupForm } from './cognito-totp-forms';
import { Notification } from './notification';
import { TextInput, type TextInputProps } from './text-input';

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
const description = css({ color: 'fg.muted', textStyle: 'sm' });
const form = css({ display: 'flex', flexDirection: 'column', gap: '8' });
const actions = css({ display: 'flex', flexDirection: 'column', gap: '2' });

const Credentials = z.object({ username: z.string(), password: z.string() });

const NewPasswordValues = z.object({
  newPassword: z.string(),
  userAttributes: z.record(z.string(), z.string()).optional(),
});

const PASSWORDS_DIFFER = 'ra_park_ui.cognito.new_password.mismatch';

const sameAsNewPassword = (value: unknown, values: unknown) =>
  NewPasswordValues.pick({ newPassword: true }).safeParse(values).data
    ?.newPassword === value
    ? undefined
    : PASSWORDS_DIFFER;

/** What the user signs in with: the pool's username, or the email or phone number it accepts as one. */
export type CognitoUsernameType = 'email' | 'username' | 'phone';

// Password managers key saved logins on `autocomplete="username"` whatever the identifier is; `type` and `inputMode`
// pick the keyboard, and a username must not be auto-capitalised or auto-corrected on mobile.
const usernameInputPropsOf = (
  usernameType: CognitoUsernameType
): Pick<
  TextInputProps,
  | 'label'
  | 'type'
  | 'inputMode'
  | 'autoCapitalize'
  | 'autoCorrect'
  | 'spellCheck'
  | 'validate'
  | 'helperText'
> => {
  switch (usernameType) {
    case 'email':
      return {
        label: 'ra_park_ui.cognito.username.email',
        type: 'email',
        inputMode: 'email',
        validate: [required(), email()],
      };
    case 'username':
      return {
        label: 'ra_park_ui.cognito.username.username',
        type: 'text',
        inputMode: 'text',
        autoCapitalize: 'none',
        autoCorrect: 'off',
        spellCheck: false,
        validate: required(),
      };
    case 'phone':
      return {
        label: 'ra_park_ui.cognito.username.phone',
        // Cognito matches phone numbers in E.164 only; a hint beats rejecting other formats the pool might accept.
        helperText: 'ra_park_ui.cognito.username.phone_hint',
        type: 'tel',
        inputMode: 'tel',
        validate: required(),
      };
    default:
      throw new Error(`Unknown usernameType: ${usernameType satisfies never}`);
  }
};

const failureMessageKey = (
  failure: CognitoSignInFailure,
  usernameType: CognitoUsernameType
) => {
  switch (failure.reason) {
    case 'wrongCredentials':
      return `ra_park_ui.cognito.failure.wrong_credentials.${usernameType}`;
    case 'temporaryPasswordExpired':
      return 'ra_park_ui.cognito.failure.temporary_password_expired';
    case 'passwordResetRequired':
      return 'ra_park_ui.cognito.failure.password_reset_required';
    case 'tooManyAttempts':
      return 'ra_park_ui.cognito.failure.too_many_attempts';
    case 'invalidPassword':
      return 'ra_park_ui.cognito.failure.invalid_password';
    case 'sessionExpired':
      return 'ra_park_ui.cognito.failure.session_expired';
    case 'wrongCode':
      return 'ra_park_ui.cognito.failure.wrong_code';
    case 'signInExpired':
      return 'ra_park_ui.cognito.failure.sign_in_expired';
    case 'unsupportedStep':
      return 'ra_park_ui.cognito.failure.unsupported_step';
    case 'failed':
      return 'ra_park_ui.cognito.failure.failed';
    default:
      throw new Error(`Unknown sign-in failure: ${failure satisfies never}`);
  }
};

function FailureAlert({
  failure,
  usernameType,
  renderUnsupportedStep,
}: {
  failure: CognitoSignInFailure;
  usernameType: CognitoUsernameType;
  renderUnsupportedStep: CognitoLoginPageProps['renderUnsupportedStep'];
}) {
  const translate = useTranslate();
  const generic = () =>
    translate(failureMessageKey(failure, usernameType), {
      step: 'signInStep' in failure ? failure.signInStep : undefined,
    });
  return (
    <Alert.Root status="error">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Description>
          {(failure.reason === 'unsupportedStep'
            ? renderUnsupportedStep?.(failure.signInStep)
            : undefined) ?? generic()}
        </Alert.Description>
      </Alert.Content>
    </Alert.Root>
  );
}

type Flow = ReturnType<typeof useCognitoSignInFlow>;

function CredentialsForm({
  flow,
  usernameType,
}: {
  flow: Flow;
  usernameType: CognitoUsernameType;
}) {
  const translate = useTranslate();
  return (
    <Form
      className={form}
      onSubmit={(values: unknown) => flow.signIn(Credentials.parse(values))}
      // The fields show what is wrong; ra-core's "form is not valid" toast would linger beside them.
      disableInvalidFormNotification
      // The browser's own bubble for `type="email"` would pre-empt the field's message.
      noValidate
    >
      <TextInput
        {...usernameInputPropsOf(usernameType)}
        source="username"
        autoComplete="username"
      />
      <TextInput
        label="ra_park_ui.cognito.password"
        source="password"
        type="password"
        autoComplete="current-password"
        validate={required()}
      />
      <Button type="submit" disabled={flow.pending}>
        {translate('ra.auth.sign_in', { _: 'Sign in' })}
      </Button>
    </Form>
  );
}

function NewPasswordForm({
  flow,
  missingAttributes,
}: {
  flow: Flow;
  missingAttributes: ReadonlyArray<string>;
}) {
  const translate = useTranslate();
  return (
    <Form
      className={form}
      onSubmit={(values: unknown) =>
        flow.submitNewPassword(NewPasswordValues.parse(values))
      }
      disableInvalidFormNotification
    >
      <TextInput
        label="ra_park_ui.cognito.new_password.password"
        source="newPassword"
        type="password"
        autoComplete="new-password"
        validate={required()}
      />
      <TextInput
        label="ra_park_ui.cognito.new_password.confirmation"
        source="confirmation"
        type="password"
        autoComplete="new-password"
        validate={[required(), sameAsNewPassword]}
      />
      {missingAttributes.map((name) => (
        <TextInput
          key={name}
          label={translate(`ra_park_ui.cognito.attribute.${name}`, { _: name })}
          source={`userAttributes.${name}`}
          validate={required()}
        />
      ))}
      <div className={actions}>
        <Button type="submit" disabled={flow.pending}>
          {translate('ra_park_ui.cognito.new_password.submit')}
        </Button>
        <Button type="button" variant="plain" onClick={flow.restart}>
          {translate('ra_park_ui.cognito.new_password.back')}
        </Button>
      </div>
    </Form>
  );
}

const headingKeysOf = (state: CognitoSignInState) => {
  switch (state.step) {
    case 'signIn':
      return { title: 'ra.auth.sign_in', description: undefined };
    case 'newPassword':
      return {
        title: 'ra_park_ui.cognito.new_password.title',
        description: 'ra_park_ui.cognito.new_password.description',
      };
    case 'totpCode':
      return {
        title: 'ra_park_ui.cognito.totp.title',
        description: 'ra_park_ui.cognito.totp.description',
      };
    case 'totpSetup':
      return {
        title: 'ra_park_ui.cognito.totp_setup.title',
        description: 'ra_park_ui.cognito.totp_setup.description',
      };
    default:
      throw new Error(`Unknown sign-in step: ${state satisfies never}`);
  }
};

function StepForm({
  flow,
  usernameType,
  totpAppName,
  signInFooter,
}: {
  flow: Flow;
  usernameType: CognitoUsernameType;
  totpAppName: string;
  signInFooter: ReactNode;
}) {
  const { state } = flow;
  switch (state.step) {
    case 'signIn':
      return (
        <>
          <CredentialsForm flow={flow} usernameType={usernameType} />
          {signInFooter}
        </>
      );
    case 'newPassword':
      return (
        <NewPasswordForm
          flow={flow}
          missingAttributes={state.missingAttributes}
        />
      );
    case 'totpCode':
      return <TotpCodeForm flow={flow} />;
    case 'totpSetup':
      return (
        <TotpSetupForm
          flow={flow}
          totpSetupDetails={state.totpSetupDetails}
          appName={totpAppName}
        />
      );
    default:
      throw new Error(`Unknown sign-in step: ${state satisfies never}`);
  }
}

export type CognitoLoginPageProps = {
  readonly redirectTo?: string;
  /** Default `'email'`. Sets the field's label, keyboard and the wrong-credentials message. */
  readonly usernameType?: CognitoUsernameType;
  /**
   * The name an authenticator app lists the account under when the user adds it at the TOTP setup step, next to the
   * username. Default: `window.location.hostname`.
   */
  readonly totpAppName?: string;
  /**
   * What to tell a user whose account needs a step this page has no screen for (SMS or email code, MFA selection, …),
   * in the error alert.
   * `undefined` keeps the generic message, so an app can word only the steps its pool uses.
   */
  readonly renderUnsupportedStep?: (
    signInStep: UnsupportedCognitoSignInStep
  ) => ReactNode;
  /** Above the title on every step, e.g. the app's logo. */
  readonly header?: ReactNode;
  /**
   * Under the password form, on that step only: what the user needs before signing in, such as how to get a forgotten
   * password or a link to another way of signing in.
   */
  readonly signInFooter?: ReactNode;
};

/**
 * A login page for {@link cognitoAuthProvider}: the password, then a new password when Cognito asks for one after a
 * temporary password, and the code of an authenticator app (TOTP), with a QR code to add the app first when the user
 * has none. `<Admin authProvider={cognitoAuthProvider(auth)} loginPage={CognitoLoginPage}>`.
 */
export function CognitoLoginPage({
  redirectTo,
  usernameType = 'email',
  totpAppName,
  renderUnsupportedStep,
  header,
  signInFooter,
}: CognitoLoginPageProps) {
  const flow = useCognitoSignInFlow({ redirectTo });
  const translate = useTranslate();
  const { state, failure } = flow;
  const keys = headingKeysOf(state);

  return (
    <div className={page}>
      <div className={panel}>
        {header}
        <div className={heading}>
          <h1 className={title}>{translate(keys.title, { _: 'Sign in' })}</h1>
          {keys.description !== undefined && (
            <p className={description}>{translate(keys.description)}</p>
          )}
        </div>
        {failure !== undefined && (
          <FailureAlert
            failure={failure}
            usernameType={usernameType}
            renderUnsupportedStep={renderUnsupportedStep}
          />
        )}
        <StepForm
          flow={flow}
          usernameType={usernameType}
          totpAppName={totpAppName ?? window.location.hostname}
          signInFooter={signInFooter}
        />
      </div>
      <Notification />
    </div>
  );
}
