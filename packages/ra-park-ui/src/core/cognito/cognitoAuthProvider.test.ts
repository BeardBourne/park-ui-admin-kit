import type * as AmplifyAuth from 'aws-amplify/auth';
import { describe, expect, expectTypeOf, it } from 'vitest';
import type { CognitoAuthFunctions } from './authFunctions';
import { cognitoAuthProvider } from './cognitoAuthProvider';
import { fakeCognitoAuth, fakeTotpCode } from './fakeAuth.testing';
import { CognitoNextStepError } from './nextStep';

const users = {
  alice: {
    password: 'alice-password',
    attributes: { name: 'Alice', email: 'alice@example.com' },
    groups: ['admin'],
  },
  bob: {
    password: 'temporary',
    mustChangePassword: true,
    attributes: { email: 'bob@example.com' },
  },
  carol: { password: 'carol-password', totp: 'enrolled', attributes: {} },
  dave: { password: 'dave-password', totp: 'setupRequired', attributes: {} },
  erin: {
    password: 'temporary',
    mustChangePassword: true,
    totp: 'setupRequired',
    attributes: {},
  },
} as const;

const setUp = (options?: Parameters<typeof cognitoAuthProvider>[1]) => {
  const auth = fakeCognitoAuth(users);
  return { auth, provider: cognitoAuthProvider(auth, options) };
};

describe('cognitoAuthProvider', () => {
  it('takes the real aws-amplify/auth module', () => {
    expectTypeOf<typeof AmplifyAuth>().toExtend<CognitoAuthFunctions>();
  });

  it('signs in, then reads identity and the ID token groups as permissions', async () => {
    const { provider } = setUp();

    await expect(provider.checkAuth({})).rejects.toThrow();
    await provider.login({ username: 'alice', password: 'alice-password' });

    await expect(provider.checkAuth({})).resolves.toBeUndefined();
    await expect(provider.getIdentity?.()).resolves.toEqual({
      id: 'id-alice',
      fullName: 'Alice',
    });
    await expect(provider.getPermissions?.({})).resolves.toEqual(['admin']);
  });

  it('rejects a wrong password with Cognito’s error', async () => {
    const { provider } = setUp();

    await expect(
      provider.login({ username: 'alice', password: 'wrong' })
    ).rejects.toMatchObject({ name: 'NotAuthorizedException' });
  });

  it('rejects with the new password step, then completes it', async () => {
    const { auth, provider } = setUp();

    const rejection: unknown = await provider
      .login({ username: 'bob', password: 'temporary' })
      .catch((error: unknown) => error);
    expect(rejection).toBeInstanceOf(CognitoNextStepError);
    expect(rejection).toMatchObject({
      nextStep: { step: 'newPassword', missingAttributes: [] },
    });

    await provider.completeNewPassword({ newPassword: 'brand-new-password' });

    await expect(provider.checkAuth({})).resolves.toBeUndefined();
    expect(auth.passwordOf('bob')).toBe('brand-new-password');
  });

  it('completes the new password step through login too, as useLogin calls it', async () => {
    const { provider } = setUp();
    await provider
      .login({ username: 'bob', password: 'temporary' })
      .catch(() => undefined);

    await provider.login({ newPassword: 'brand-new-password' });

    await expect(provider.checkAuth({})).resolves.toBeUndefined();
  });

  it('rejects with the TOTP code step, then signs in with the right code only', async () => {
    const { provider } = setUp();

    await expect(
      provider.login({ username: 'carol', password: 'carol-password' })
    ).rejects.toMatchObject({ nextStep: { step: 'totpCode' } });
    await expect(
      provider.confirmTotp({ totpCode: '000000' })
    ).rejects.toMatchObject({ name: 'CodeMismatchException' });

    await provider.confirmTotp({ totpCode: fakeTotpCode });

    await expect(provider.checkAuth({})).resolves.toBeUndefined();
  });

  it('rejects with the TOTP setup step and its details, then completes it through login', async () => {
    const { auth, provider } = setUp();

    const rejection: unknown = await provider
      .login({ username: 'dave', password: 'dave-password' })
      .catch((error: unknown) => error);
    expect(rejection).toBeInstanceOf(CognitoNextStepError);
    const nextStep =
      rejection instanceof CognitoNextStepError
        ? rejection.nextStep
        : undefined;
    expect(nextStep?.step).toBe('totpSetup');
    expect(
      nextStep?.step === 'totpSetup'
        ? nextStep.totpSetupDetails.getSetupUri('Example').href
        : undefined
    ).toBe(
      'otpauth://totp/Example:dave?secret=FAKESECRET234567&issuer=Example'
    );

    await provider.login({ totpCode: fakeTotpCode });

    await expect(provider.checkAuth({})).resolves.toBeUndefined();
    expect(auth.totpOf('dave')).toBe('enrolled');
  });

  it('chains the new password into the TOTP setup', async () => {
    const { provider } = setUp();
    await provider
      .login({ username: 'erin', password: 'temporary' })
      .catch(() => undefined);

    await expect(
      provider.completeNewPassword({ newPassword: 'brand-new-password' })
    ).rejects.toMatchObject({ nextStep: { step: 'totpSetup' } });
    await provider.confirmTotp({ totpCode: fakeTotpCode });

    await expect(provider.checkAuth({})).resolves.toBeUndefined();
  });

  it('rejects a step it has no screen for as unsupported', async () => {
    const auth = fakeCognitoAuth(users);
    const provider = cognitoAuthProvider({
      ...auth,
      signIn: () =>
        Promise.resolve({
          nextStep: { signInStep: 'CONFIRM_SIGN_IN_WITH_SMS_CODE' },
        }),
    });

    await expect(
      provider.login({ username: 'carol', password: 'carol-password' })
    ).rejects.toMatchObject({
      nextStep: {
        step: 'unsupported',
        signInStep: 'CONFIRM_SIGN_IN_WITH_SMS_CODE',
      },
    });
  });

  it('signs in over a session left behind', async () => {
    const { provider } = setUp();
    await provider.login({ username: 'alice', password: 'alice-password' });

    await provider.login({ username: 'alice', password: 'alice-password' });

    await expect(provider.checkAuth({})).resolves.toBeUndefined();
  });

  it('signs out', async () => {
    const { provider } = setUp();
    await provider.login({ username: 'alice', password: 'alice-password' });

    await provider.logout({});

    await expect(provider.checkAuth({})).rejects.toThrow();
    await expect(provider.getPermissions?.({})).resolves.toEqual([]);
  });

  it('signs out on 401 and 403 by default, and on the statuses given', async () => {
    const { provider } = setUp();
    const { provider: only401 } = setUp({ signOutOnStatus: [401] });

    await expect(provider.checkError({ status: 401 })).rejects.toThrow();
    await expect(provider.checkError({ status: 403 })).rejects.toThrow();
    await expect(provider.checkError({ status: 500 })).resolves.toBeUndefined();
    await expect(provider.checkError(new Error('x'))).resolves.toBeUndefined();
    await expect(only401.checkError({ status: 403 })).resolves.toBeUndefined();
  });

  it('maps identity and permissions as configured', async () => {
    const { provider } = setUp({
      identityOf: ({ user, attributes }) => ({
        id: user.username,
        fullName: attributes.email,
      }),
      permissionsOf: (claims) => ({ subject: claims.sub }),
    });
    await provider.login({ username: 'alice', password: 'alice-password' });

    await expect(provider.getIdentity?.()).resolves.toEqual({
      id: 'alice',
      fullName: 'alice@example.com',
    });
    await expect(provider.getPermissions?.({})).resolves.toEqual({
      subject: 'id-alice',
    });
  });
});
