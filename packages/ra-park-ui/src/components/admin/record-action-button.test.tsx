import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  type DataProvider,
  type Identifier,
  memoryStore,
  Resource,
  TestMemoryRouter,
} from 'ra-core';
import fakeRestProvider from 'ra-data-fakerest';
import { describe, expect, it, vi } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { Admin } from './admin';
import { DataTable } from './data-table';
import { List } from './list';
import {
  RecordActionButton,
  type RecordActionButtonProps,
} from './record-action-button';
import { SecretValue } from './secret-value';

interface Customer {
  id: string;
  name: string;
  status: 'active' | 'reset';
}

type CustomerDataProvider = DataProvider & {
  issuePassword: (id: Identifier) => Promise<{ password: string }>;
};

const customerDataProvider = (
  issuePassword?: CustomerDataProvider['issuePassword']
): CustomerDataProvider => {
  const base = fakeRestProvider({
    customers: [{ id: 'alice@example.com', name: 'Alice', status: 'active' }],
  });
  return {
    ...base,
    issuePassword:
      issuePassword ??
      ((id) =>
        base
          .update('customers', {
            id,
            data: { status: 'reset' },
            previousData: {},
          })
          .then(() => ({ password: 'Tmp-Secret-123' }))),
  };
};

type IssueButtonProps = Partial<
  RecordActionButtonProps<Customer, { password: string }, CustomerDataProvider>
>;

function Wrapper({
  dataProvider,
  onLocation,
  ...buttonProps
}: IssueButtonProps & {
  dataProvider: CustomerDataProvider;
  onLocation: (pathname: string) => void;
}) {
  return (
    <TestMemoryRouter
      initialEntries={['/customers']}
      locationCallback={({ pathname }) => onLocation(pathname)}
    >
      <Admin
        dataProvider={dataProvider}
        i18nProvider={i18nProvider}
        store={memoryStore()}
      >
        <Resource
          name="customers"
          list={
            <List>
              <DataTable rowClick="edit">
                <DataTable.Col source="name" />
                <DataTable.Col source="status" />
                <DataTable.Col>
                  <RecordActionButton<
                    Customer,
                    { password: string },
                    CustomerDataProvider
                  >
                    label="Issue a temporary password"
                    action={({ record, dataProvider: provider }) =>
                      provider.issuePassword(record.id)
                    }
                    {...buttonProps}
                  />
                </DataTable.Col>
              </DataTable>
            </List>
          }
          edit={<div>Edit page</div>}
        />
      </Admin>
    </TestMemoryRouter>
  );
}

const setup = (
  props: IssueButtonProps = {},
  dataProvider = customerDataProvider()
) => {
  const onLocation = vi.fn<(pathname: string) => void>();
  render(
    <Wrapper dataProvider={dataProvider} onLocation={onLocation} {...props} />
  );
  return { onLocation };
};

describe('<RecordActionButton>', () => {
  it('confirms, shows the result once, refreshes the list and never opens the row', async () => {
    const { onLocation } = setup({
      confirmTitle: 'Issue a temporary password?',
      confirmContent: ({ name }) =>
        `${name} can no longer sign in with the current password.`,
      renderResult: ({ password }) => (
        <SecretValue value={password} label="Temporary password" />
      ),
    });
    fireEvent.click(
      await screen.findByRole('button', { name: 'Issue a temporary password' })
    );
    expect(
      await screen.findByText(
        'Alice can no longer sign in with the current password.'
      )
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(await screen.findByText('Tmp-Secret-123')).toBeTruthy();
    expect(
      screen.getByText('Copy it now: it will not be shown again.')
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Copy' })).toBeTruthy();
    expect(await screen.findByText('reset')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() =>
      expect(screen.queryByText('Tmp-Secret-123')).toBeNull()
    );
    expect(onLocation.mock.calls.map(([pathname]) => pathname)).not.toContain(
      '/customers/alice@example.com'
    );
  });

  it('runs at once without confirmTitle and notifies when there is no result to show', async () => {
    const issuePassword = vi.fn(() => Promise.resolve({ password: 'unused' }));
    setup({}, customerDataProvider(issuePassword));
    fireEvent.click(
      await screen.findByRole('button', { name: 'Issue a temporary password' })
    );
    expect(await screen.findByText('Done')).toBeTruthy();
    expect(issuePassword).toHaveBeenCalledWith('alice@example.com');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('notifies the error and shows no result', async () => {
    setup(
      { renderResult: ({ password }) => <SecretValue value={password} /> },
      customerDataProvider(() => Promise.reject(new Error('Not allowed')))
    );
    fireEvent.click(
      await screen.findByRole('button', { name: 'Issue a temporary password' })
    );
    expect(await screen.findByText('Not allowed')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
