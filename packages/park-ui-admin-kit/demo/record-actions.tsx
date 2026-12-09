import { Portal } from '@ark-ui/react/portal';
import { useRecordAction } from '../src/core';
import { css } from 'park-ui-admin-kit/css';
import { KeyRound, Mail, MoreHorizontal } from 'lucide-react';
import {
  type DataProvider,
  type Identifier,
  Resource,
  useRecordContext,
} from 'ra-core';
import {
  DataTable,
  List,
  RecordActionButton,
  RecordActionDialogs,
  SecretValue,
} from '../src';
import { IconButton } from '../src/components/ui/button';
import * as Menu from '../src/components/ui/menu';

// Actions on a member that are not CRUD calls, through custom methods of the data provider: issuing a temporary
// password (confirmed, answered once in a dialog) and sending a welcome email (at once, with a notification).

interface Member {
  id: number;
  name: string;
  email: string;
  status: 'active' | 'temporary_password';
}

export const recordActionsData = {
  members: [
    { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', status: 'active' },
    { id: 2, name: 'Alan Turing', email: 'alan@example.com', status: 'active' },
    {
      id: 3,
      name: 'Grace Hopper',
      email: 'grace@example.com',
      status: 'active',
    },
  ],
};

type IssuedPassword = { temporaryPassword: string };

type MemberDataProvider = DataProvider & {
  issueTemporaryPassword: (id: Identifier) => Promise<IssuedPassword>;
  sendWelcomeEmail: (id: Identifier) => Promise<undefined>;
};

const randomPassword = () => `Tmp-${crypto.randomUUID().slice(0, 8)}`;

/** What a server would do: the member must change the password at the next sign-in. */
export const withMemberActions = (
  dataProvider: DataProvider
): MemberDataProvider => ({
  ...dataProvider,
  issueTemporaryPassword: (id) =>
    dataProvider
      .update('members', {
        id,
        data: { status: 'temporary_password' },
        previousData: {},
      })
      .then(() => ({ temporaryPassword: randomPassword() })),
  sendWelcomeEmail: () => Promise.resolve(undefined),
});

const issueTemporaryPassword = ({
  record,
  dataProvider,
}: {
  record: Member;
  dataProvider: MemberDataProvider;
}) => dataProvider.issueTemporaryPassword(record.id);

const confirmContent = ({ name }: Member) =>
  `${name} can no longer sign in with the current password.`;

const renderPassword = (
  { temporaryPassword }: IssuedPassword,
  { email }: Member
) => (
  <SecretValue
    value={temporaryPassword}
    label={`Temporary password for ${email}`}
  />
);

const rowActionsClass = css({
  display: 'flex',
  gap: '1',
  justifyContent: 'end',
});

// As buttons in the row.
function RowButtons() {
  return (
    <div className={rowActionsClass}>
      <RecordActionButton<Member, IssuedPassword, MemberDataProvider>
        label="Issue a temporary password"
        icon={<KeyRound />}
        iconOnly
        action={issueTemporaryPassword}
        confirmTitle="Issue a temporary password?"
        confirmContent={confirmContent}
        renderResult={renderPassword}
      />
      <RecordActionButton<Member, undefined, MemberDataProvider>
        label="Send the welcome email"
        icon={<Mail />}
        iconOnly
        action={({ record, dataProvider }) =>
          dataProvider.sendWelcomeEmail(record.id)
        }
        successMessage="Welcome email sent"
      />
    </div>
  );
}

// From a menu of your own: the menu unmounts its items once closed, so the hook and the dialogs live beside it.
function RowMenu() {
  const record = useRecordContext<Member>();
  const action = useRecordAction<Member, IssuedPassword, MemberDataProvider>({
    action: issueTemporaryPassword,
  });
  return (
    <>
      <Menu.Root positioning={{ placement: 'bottom-end' }}>
        <Menu.Trigger asChild>
          <IconButton variant="plain" colorPalette="gray" aria-label="More">
            <MoreHorizontal />
          </IconButton>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content>
              <Menu.Item value="issue" onSelect={() => action.start(record)}>
                Issue a temporary password
              </Menu.Item>
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
      <RecordActionDialogs
        action={action}
        confirmTitle="Issue a temporary password?"
        confirmContent={confirmContent}
        renderResult={renderPassword}
        resultTitle="Temporary password issued"
      />
    </>
  );
}

function MemberList() {
  return (
    <List>
      <DataTable rowClick={false} bulkActionButtons={false}>
        <DataTable.Col source="name" />
        <DataTable.Col source="email" />
        <DataTable.Col source="status" />
        <DataTable.Col label="Actions">
          <RowButtons />
        </DataTable.Col>
        <DataTable.Col label="Menu">
          <RowMenu />
        </DataTable.Col>
      </DataTable>
    </List>
  );
}

export const recordActionsResource = (
  <Resource name="members" list={MemberList} />
);
