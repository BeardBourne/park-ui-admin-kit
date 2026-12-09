import type {
  CognitoTotpSetupDetails,
  useCognitoSignInFlow,
} from '../../core/cognito';
import { css } from 'park-ui-admin-kit/css';
import { QRCodeSVG } from 'qrcode.react';
import { Form, required, useTranslate } from 'ra-core';
import type { ReactNode } from 'react';
import { z } from 'zod';
import { Button } from '../ui/button';
import { SecretValue } from './secret-value';
import { TextInput } from './text-input';

const form = css({ display: 'flex', flexDirection: 'column', gap: '8' });
const actions = css({ display: 'flex', flexDirection: 'column', gap: '2' });
const totpSetup = css({ display: 'flex', flexDirection: 'column', gap: '4' });
const qrCode = css({ alignSelf: 'center' });

type Flow = Pick<
  ReturnType<typeof useCognitoSignInFlow>,
  'submitTotpCode' | 'pending' | 'restart'
>;

// Some authenticator apps show the code as two groups of three digits.
const TotpCodeValues = z.object({
  totpCode: z.string().transform((code) => code.replaceAll(' ', '')),
});

const TOTP_CODE = /^\d{3} ?\d{3}$/u;

const isTotpCode = (value: unknown) =>
  typeof value === 'string' && TOTP_CODE.test(value)
    ? undefined
    : 'ra_park_ui.cognito.totp.code_format';

/** @package */
export function TotpCodeForm({
  flow,
  children,
}: {
  flow: Flow;
  /** Above the code field. */
  children?: ReactNode;
}) {
  const translate = useTranslate();
  return (
    <Form
      className={form}
      onSubmit={(values: unknown) =>
        flow.submitTotpCode(TotpCodeValues.parse(values))
      }
      disableInvalidFormNotification
    >
      {children}
      <TextInput
        label="ra_park_ui.cognito.totp.code"
        source="totpCode"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        validate={[required(), isTotpCode]}
      />
      <div className={actions}>
        <Button type="submit" disabled={flow.pending}>
          {translate('ra_park_ui.cognito.totp.submit')}
        </Button>
        <Button type="button" variant="plain" onClick={flow.restart}>
          {translate('ra_park_ui.cognito.totp.back')}
        </Button>
      </div>
    </Form>
  );
}

/** @package */
export function TotpSetupForm({
  flow,
  totpSetupDetails,
  appName,
}: {
  flow: Flow;
  totpSetupDetails: CognitoTotpSetupDetails;
  appName: string;
}) {
  const translate = useTranslate();
  return (
    <TotpCodeForm flow={flow}>
      <div className={totpSetup}>
        <QRCodeSVG
          className={qrCode}
          value={totpSetupDetails.getSetupUri(appName).href}
          size={176}
          marginSize={2}
          title={translate('ra_park_ui.cognito.totp_setup.qr_code')}
        />
        <SecretValue
          value={totpSetupDetails.sharedSecret}
          label="ra_park_ui.cognito.totp_setup.secret"
          warning={false}
        />
      </div>
    </TotpCodeForm>
  );
}
