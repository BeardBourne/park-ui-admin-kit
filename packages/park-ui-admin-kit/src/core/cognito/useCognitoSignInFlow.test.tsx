import { act, renderHook, waitFor } from '@testing-library/react';
import { CoreAdminContext } from 'ra-core';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { cognitoAuthProvider } from './cognitoAuthProvider';
import { fakeCognitoAuth, fakeTotpCode } from './fakeAuth.testing';
import { useCognitoSignInFlow } from './useCognitoSignInFlow';

const fakeAuth = () =>
  fakeCognitoAuth({
    alice: { password: 'alice-password', attributes: {} },
    bob: { password: 'temporary', mustChangePassword: true, attributes: {} },
    carol: { password: 'carol-password', totp: 'enrolled', attributes: {} },
    erin: {
      password: 'temporary',
      mustChangePassword: true,
      totp: 'setupRequired',
      attributes: {},
    },
  });

const setUp = (auth = fakeAuth()) => {
  const authProvider = cognitoAuthProvider(auth);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <CoreAdminContext authProvider={authProvider}>{children}</CoreAdminContext>
  );
  const { result } = renderHook(() => useCognitoSignInFlow(), { wrapper });
  return { authProvider, result };
};

describe('useCognitoSignInFlow', () => {
  it('signs in with a password', async () => {
    const { authProvider, result } = setUp();

    await act(() =>
      result.current.signIn({ username: 'alice', password: 'alice-password' })
    );

    expect(result.current.failure).toBeUndefined();
    await expect(authProvider.checkAuth({})).resolves.toBeUndefined();
  });

  it('reports wrong credentials and stays on the password', async () => {
    const { result } = setUp();

    await act(() =>
      result.current.signIn({ username: 'alice', password: 'wrong' })
    );

    expect(result.current.state).toEqual({ step: 'signIn' });
    expect(result.current.failure).toEqual({ reason: 'wrongCredentials' });
    expect(result.current.pending).toBe(false);
  });

  it('moves to the new password, reports a rejected one, then signs in', async () => {
    const { authProvider, result } = setUp();

    await act(() =>
      result.current.signIn({ username: 'bob', password: 'temporary' })
    );
    expect(result.current.state).toEqual({
      step: 'newPassword',
      missingAttributes: [],
    });

    await act(() => result.current.submitNewPassword({ newPassword: 'short' }));
    expect(result.current.state.step).toBe('newPassword');
    expect(result.current.failure).toEqual({ reason: 'invalidPassword' });

    await act(() =>
      result.current.submitNewPassword({ newPassword: 'long-enough' })
    );
    expect(result.current.failure).toBeUndefined();
    await expect(authProvider.checkAuth({})).resolves.toBeUndefined();
  });

  it('moves to the TOTP code, reports a wrong one, then signs in', async () => {
    const { authProvider, result } = setUp();

    await act(() =>
      result.current.signIn({ username: 'carol', password: 'carol-password' })
    );
    expect(result.current.state).toEqual({ step: 'totpCode' });

    await act(() => result.current.submitTotpCode({ totpCode: '000000' }));
    expect(result.current.state).toEqual({ step: 'totpCode' });
    expect(result.current.failure).toEqual({ reason: 'wrongCode' });

    await act(() => result.current.submitTotpCode({ totpCode: fakeTotpCode }));
    expect(result.current.failure).toBeUndefined();
    await expect(authProvider.checkAuth({})).resolves.toBeUndefined();
  });

  it('chains the new password into the TOTP setup, then signs in', async () => {
    const { authProvider, result } = setUp();

    await act(() =>
      result.current.signIn({ username: 'erin', password: 'temporary' })
    );
    await act(() =>
      result.current.submitNewPassword({ newPassword: 'long-enough' })
    );
    const { state } = result.current;
    expect(state.step).toBe('totpSetup');
    expect(
      state.step === 'totpSetup'
        ? state.totpSetupDetails.sharedSecret
        : undefined
    ).toBe('FAKESECRET234567');

    await act(() => result.current.submitTotpCode({ totpCode: '000000' }));
    expect(result.current.state.step).toBe('totpSetup');
    expect(result.current.failure).toEqual({ reason: 'wrongCode' });

    await act(() => result.current.submitTotpCode({ totpCode: fakeTotpCode }));
    expect(result.current.failure).toBeUndefined();
    await expect(authProvider.checkAuth({})).resolves.toBeUndefined();
  });

  it('goes back to the password when the sign-in to finish with a code is gone', async () => {
    const { result } = setUp();
    await act(() =>
      result.current.signIn({ username: 'carol', password: 'carol-password' })
    );
    act(() => {
      result.current.restart();
    });
    await act(() =>
      result.current.signIn({ username: 'alice', password: 'alice-password' })
    );

    await act(() => result.current.submitTotpCode({ totpCode: fakeTotpCode }));

    await waitFor(() =>
      expect(result.current.failure).toEqual({ reason: 'signInExpired' })
    );
    expect(result.current.state).toEqual({ step: 'signIn' });
  });

  it('reports a step it does not support', async () => {
    const { result } = setUp({
      ...fakeAuth(),
      signIn: () =>
        Promise.resolve({
          nextStep: { signInStep: 'CONFIRM_SIGN_IN_WITH_SMS_CODE' },
        }),
    });

    await act(() =>
      result.current.signIn({ username: 'carol', password: 'carol-password' })
    );

    expect(result.current.state).toEqual({ step: 'signIn' });
    expect(result.current.failure).toEqual({
      reason: 'unsupportedStep',
      signInStep: 'CONFIRM_SIGN_IN_WITH_SMS_CODE',
    });
  });

  it('goes back to the password when the sign-in to finish is gone', async () => {
    const { result } = setUp();
    await act(() =>
      result.current.signIn({ username: 'bob', password: 'temporary' })
    );
    act(() => {
      result.current.restart();
    });
    await act(() =>
      result.current.signIn({ username: 'alice', password: 'alice-password' })
    );

    await act(() =>
      result.current.submitNewPassword({ newPassword: 'long-enough' })
    );

    await waitFor(() =>
      expect(result.current.failure).toEqual({ reason: 'sessionExpired' })
    );
    expect(result.current.state).toEqual({ step: 'signIn' });
  });
});
