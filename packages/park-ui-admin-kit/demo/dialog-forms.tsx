import { useDialogToggle } from '../src/core';
import { css } from 'park-ui-admin-kit/css';
import { Plus } from 'lucide-react';
import { Resource, required } from 'ra-core';
import {
  BooleanField,
  BooleanInput,
  CreateButton,
  DataTable,
  CreateDialog,
  EditDialog,
  ShowDialog,
  EditButton,
  List,
  RecordField,
  SelectField,
  SelectInput,
  SimpleForm,
  TextInput,
} from '../src';
import { Button } from '../src/components/ui/button';
import { PlainPartsButton } from './plain-parts';

// A `tasks` resource with no create, edit or show page: its list opens them in dialogs. The URL drives them (row
// click → `/tasks/1/show`, `<EditButton>` → `/tasks/1`, `<CreateButton>` → `/tasks/create`), so Back closes them.
// "Quick add" opens a create dialog from local state instead, without touching the URL.
export const dialogFormsData = {
  tasks: [
    { id: 1, title: 'Write the release notes', priority: 'high', done: false },
    { id: 2, title: 'Review the dialog forms', priority: 'medium', done: true },
    { id: 3, title: 'Water the plants', priority: 'low', done: false },
  ],
};

const priorities = [
  { id: 'high', name: 'High' },
  { id: 'medium', name: 'Medium' },
  { id: 'low', name: 'Low' },
];

const actionsClass = css({ alignItems: 'center', display: 'flex', gap: '2' });
const fieldsClass = css({ display: 'flex', flexDirection: 'column', gap: '4' });

function TaskInputs() {
  return (
    <>
      <TextInput source="title" validate={required()} />
      <SelectInput source="priority" choices={priorities} />
      <BooleanInput source="done" />
    </>
  );
}

function QuickAddButton() {
  const { open, dialogProps } = useDialogToggle();
  return (
    <>
      <Button variant="outline" onClick={open}>
        <Plus />
        Quick add
      </Button>
      <CreateDialog
        {...dialogProps}
        title="Quick add a task"
        record={{ priority: 'medium', done: false }}
      >
        <SimpleForm>
          <TaskInputs />
        </SimpleForm>
      </CreateDialog>
    </>
  );
}

function TaskList() {
  return (
    <List
      actions={
        <div className={actionsClass}>
          <PlainPartsButton />
          <QuickAddButton />
          <CreateButton />
        </div>
      }
    >
      <DataTable rowClick="show" bulkActionButtons={false}>
        <DataTable.Col source="title" />
        <DataTable.Col source="priority">
          <SelectField source="priority" choices={priorities} />
        </DataTable.Col>
        <DataTable.Col source="done" field={BooleanField} />
        <DataTable.Col label="">
          <EditButton />
        </DataTable.Col>
      </DataTable>
      <CreateDialog>
        {/* Asks before saving, with what will be saved. */}
        <SimpleForm
          confirmSave={{
            title: 'Add this task?',
            content: ({ title }) =>
              `「${String(title)}」 is added to the list.`,
            confirm: 'Add',
          }}
        >
          <TaskInputs />
        </SimpleForm>
      </CreateDialog>
      <EditDialog>
        <SimpleForm warnWhenUnsavedChanges>
          <TaskInputs />
        </SimpleForm>
      </EditDialog>
      <ShowDialog>
        <div className={fieldsClass}>
          <RecordField source="title" />
          <RecordField source="priority">
            <SelectField source="priority" choices={priorities} />
          </RecordField>
          <RecordField source="done" field={BooleanField} />
        </div>
      </ShowDialog>
    </List>
  );
}

export const dialogFormsResource = (
  <Resource
    key="tasks"
    name="tasks"
    list={TaskList}
    hasCreate
    hasEdit
    hasShow
  />
);
