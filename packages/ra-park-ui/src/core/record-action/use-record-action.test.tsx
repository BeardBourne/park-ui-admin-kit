import { act, renderHook, waitFor } from '@testing-library/react';
import {
  CoreAdminContext,
  type DataProvider,
  type Identifier,
  RecordContextProvider,
  ResourceContextProvider,
  useGetList,
  useNotificationContext,
} from 'ra-core';
import fakeRestProvider from 'ra-data-fakerest';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  type UseRecordActionOptions,
  useRecordAction,
} from './use-record-action';

interface Customer {
  id: string;
  name: string;
}

type CustomerDataProvider = DataProvider & {
  issuePassword: (id: Identifier) => Promise<{ password: string }>;
};

const alice: Customer = { id: 'alice@example.com', name: 'Alice' };
const bob: Customer = { id: 'bob@example.com', name: 'Bob' };

const setup = (
  options: Partial<
    UseRecordActionOptions<Customer, { password: string }, CustomerDataProvider>
  > = {},
  issuePassword: CustomerDataProvider['issuePassword'] = (id) =>
    Promise.resolve({ password: `secret-for-${String(id)}` })
) => {
  const base = fakeRestProvider({ customers: [alice, bob] });
  const getList = vi.spyOn(base, 'getList');
  const dataProvider: CustomerDataProvider = { ...base, issuePassword };
  const wrapper = ({ children }: { children: ReactNode }) => (
    <CoreAdminContext dataProvider={dataProvider}>
      <ResourceContextProvider value="customers">
        <RecordContextProvider value={alice}>{children}</RecordContextProvider>
      </ResourceContextProvider>
    </CoreAdminContext>
  );
  const { result } = renderHook(
    () => ({
      action: useRecordAction<
        Customer,
        { password: string },
        CustomerDataProvider
      >({
        action: ({ record, dataProvider: provider }) =>
          provider.issuePassword(record.id),
        ...options,
      }),
      customers: useGetList<Customer>('customers').data,
      notifications: useNotificationContext().notifications,
    }),
    { wrapper }
  );
  return { result, getList };
};

describe('useRecordAction', () => {
  it('confirms, runs a custom data provider method, keeps the result until closed and refetches the resource', async () => {
    const { result, getList } = setup();
    await waitFor(() => expect(result.current.customers).toHaveLength(2));
    expect(result.current.action.state).toEqual({ status: 'idle' });

    act(() => result.current.action.start());
    expect(result.current.action.state).toEqual({
      status: 'confirming',
      record: alice,
    });

    const callsBefore = getList.mock.calls.length;
    act(() => result.current.action.confirm());
    await waitFor(() =>
      expect(result.current.action.state).toEqual({
        status: 'done',
        record: alice,
        result: { password: 'secret-for-alice@example.com' },
      })
    );
    await waitFor(() =>
      expect(getList.mock.calls.length).toBeGreaterThan(callsBefore)
    );
    expect(result.current.notifications).toEqual([]);

    act(() => result.current.action.close());
    expect(result.current.action.state).toEqual({ status: 'idle' });
  });

  it('runs at once without confirmation, on the record given to start, and notifies the success message', async () => {
    const onSuccess = vi.fn();
    const { result } = setup({
      confirm: false,
      successMessage: 'Password issued',
      onSuccess,
    });
    act(() => result.current.action.start(bob));
    await waitFor(() =>
      expect(result.current.action.state).toMatchObject({
        status: 'done',
        record: bob,
      })
    );
    expect(onSuccess).toHaveBeenCalledWith(
      { password: 'secret-for-bob@example.com' },
      bob
    );
    expect(result.current.notifications.map(({ message }) => message)).toEqual([
      'Password issued',
    ]);
  });

  it('is pending while the call runs, and closing then does nothing', async () => {
    const resolvers: Array<(answer: { password: string }) => void> = [];
    const promise = new Promise<{ password: string }>((resolve) => {
      resolvers.push(resolve);
    });
    const { result } = setup({ confirm: false }, () => promise);
    act(() => result.current.action.start());
    await waitFor(() =>
      expect(result.current.action.state).toEqual({
        status: 'pending',
        record: alice,
      })
    );
    act(() => result.current.action.close());
    expect(result.current.action.state.status).toBe('pending');
    await act(async () => {
      resolvers.forEach((resolve) => resolve({ password: 'late' }));
      await promise;
    });
    await waitFor(() =>
      expect(result.current.action.state.status).toBe('done')
    );
  });

  it('notifies the error message by default', async () => {
    const { result } = setup({}, () =>
      Promise.reject(new Error('Not allowed'))
    );
    act(() => result.current.action.start());
    act(() => result.current.action.confirm());
    await waitFor(() =>
      expect(result.current.action.state).toMatchObject({
        status: 'error',
        record: alice,
      })
    );
    expect(result.current.notifications).toMatchObject([
      { message: 'Not allowed', type: 'error' },
    ]);
  });

  it('leaves errors to onError when given', async () => {
    const onError = vi.fn();
    const failure = new Error('Not allowed');
    const { result } = setup({ confirm: false, onError }, () =>
      Promise.reject(failure)
    );
    act(() => result.current.action.start());
    await waitFor(() =>
      expect(result.current.action.state.status).toBe('error')
    );
    expect(onError).toHaveBeenCalledWith(failure, alice);
    expect(result.current.notifications).toEqual([]);
  });
});
