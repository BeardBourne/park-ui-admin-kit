import { type AccessRules, ScopeBase } from '../src/core';
import { Resource } from 'ra-core';
import { DataTable, DeleteButton, List, ScopeSwitcher } from '../src';

// Tasks of one workspace at a time: the workspace is `?workspaceId=` in the URL, the switcher in the list's actions
// changes it, and every call of the data provider carries it (here in the list's filter, which ra-data-fakerest reads).
// The demo user edits the North office and the Lab only (`scopeRules`): elsewhere the Delete buttons are hidden.

const WORKSPACES = [
  { id: 'north', name: 'North office' },
  { id: 'south', name: 'South office' },
  { id: 'lab', name: 'Lab' },
];

export const scopeData = {
  workspaceTasks: [
    { id: 1, workspaceId: 'north', title: 'Replace the filter', done: false },
    { id: 2, workspaceId: 'north', title: 'Read the meter', done: true },
    { id: 3, workspaceId: 'south', title: 'Order spare pumps', done: false },
    { id: 4, workspaceId: 'lab', title: 'Calibrate the sensor', done: false },
  ],
};

type DemoPermissions = { editorIn: ReadonlyArray<string> };

export const demoPermissions: DemoPermissions = { editorIn: ['north', 'lab'] };

const editsIn = ({ editorIn }: DemoPermissions, scope: string | undefined) =>
  scope !== undefined && editorIn.includes(scope);

/** The demo's access rules: everything, but the workspace tasks are changed only in the user's workspaces. */
export const scopeRules: AccessRules<DemoPermissions> = {
  workspaceTasks: { list: () => true, edit: editsIn, delete: editsIn },
  '*': { '*': () => true },
};

function WorkspaceTaskList() {
  return (
    <ScopeBase param="workspaceId" scopes={WORKSPACES} filter>
      <List actions={<ScopeSwitcher showLabel label="Workspace" />}>
        <DataTable bulkActionButtons={false}>
          <DataTable.Col source="title" />
          <DataTable.Col source="done" />
          <DataTable.Col label="">
            <DeleteButton />
          </DataTable.Col>
        </DataTable>
      </List>
    </ScopeBase>
  );
}

export const scopeResource = (
  <Resource
    name="workspaceTasks"
    options={{ label: 'Workspace tasks' }}
    list={WorkspaceTaskList}
  />
);
