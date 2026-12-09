import { css } from 'park-ui-admin-kit/css';
import { Resource, ShowBase, useNotify } from 'ra-core';
import {
  DataTable,
  DateField,
  Edit,
  EditButton,
  List,
  RecordField,
  RecordHeader,
  ReferenceManyCount,
  ReferenceManyField,
  ResourceBreadcrumb,
  SimpleForm,
  TabbedShowLayout,
  TextInput,
} from '../src';
import { Button } from '../src/components/ui/button';

// A record page built from the show-page views: `ResourceBreadcrumb` in the header, `RecordHeader` with the
// project's facts and actions, and `TabbedShowLayout` with a tab per list (`/projects/1/show/members`, …).
export const showViewsData = {
  projects: [
    {
      id: 1,
      name: 'Harbor survey',
      status: 'active',
      owner: 'Jane Doe',
      updated_at: '2026-11-30T09:00:00.000Z',
      summary: 'Pipes under the harbor road, surveyed in two phases.',
    },
    {
      id: 2,
      name: 'Station square',
      status: 'draft',
      owner: 'John Roe',
      updated_at: '2026-12-02T15:30:00.000Z',
      summary: 'Not started yet.',
    },
  ],
  members: [
    { id: 1, project_id: 1, name: 'Aiko Sato', role: 'Lead' },
    { id: 2, project_id: 1, name: 'Ben Okafor', role: 'Surveyor' },
    { id: 3, project_id: 2, name: 'Chen Wei', role: 'Lead' },
  ],
  activities: [
    {
      id: 1,
      project_id: 1,
      date: '2026-11-30T09:00:00.000Z',
      what: 'Phase 2 uploaded',
    },
    {
      id: 2,
      project_id: 1,
      date: '2026-11-12T10:00:00.000Z',
      what: 'Project created',
    },
  ],
};

const projectFacts = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '6',
});

function ProjectList() {
  return (
    <List>
      <DataTable rowClick="show">
        <DataTable.Col source="name" />
        <DataTable.Col source="status" />
        <DataTable.Col source="owner" />
      </DataTable>
    </List>
  );
}

function ProjectShow() {
  const notify = useNotify();
  return (
    <ShowBase>
      <div className={projectFacts}>
        <ResourceBreadcrumb portal />
        <RecordHeader
          actions={<EditButton />}
          menuItems={[
            {
              value: 'archive',
              label: 'Archive',
              onSelect: () => notify('Archived (not really)'),
            },
          ]}
          description={<RecordField source="summary" label={false} />}
        >
          <RecordField source="status" />
          <RecordField source="owner" />
          <RecordField source="updated_at" field={DateField} />
        </RecordHeader>
        <TabbedShowLayout>
          <TabbedShowLayout.Tab
            label="Members"
            count={
              <ReferenceManyCount reference="members" target="project_id" />
            }
            tabsEnd={<Button size="sm">Add member</Button>}
          >
            <ReferenceManyField reference="members" target="project_id">
              <DataTable rowClick={false} bulkActionButtons={false}>
                <DataTable.Col source="name" />
                <DataTable.Col source="role" />
              </DataTable>
            </ReferenceManyField>
          </TabbedShowLayout.Tab>
          <TabbedShowLayout.Tab
            label="Activity"
            path="activity"
            tabsEnd={
              <Button size="sm" variant="outline">
                Export
              </Button>
            }
          >
            <ReferenceManyField reference="activities" target="project_id">
              <DataTable rowClick={false} bulkActionButtons={false}>
                <DataTable.Col source="date" field={DateField} />
                <DataTable.Col source="what" />
              </DataTable>
            </ReferenceManyField>
          </TabbedShowLayout.Tab>
        </TabbedShowLayout>
      </div>
    </ShowBase>
  );
}

function ProjectEdit() {
  return (
    <Edit disableBreadcrumb>
      <ResourceBreadcrumb portal page="edit" />
      <SimpleForm>
        <TextInput source="name" />
        <TextInput source="summary" multiline />
      </SimpleForm>
    </Edit>
  );
}

export const showViewsResources = [
  <Resource
    key="projects"
    name="projects"
    recordRepresentation="name"
    list={ProjectList}
    show={ProjectShow}
    edit={ProjectEdit}
  />,
  <Resource key="members" name="members" />,
  <Resource key="activities" name="activities" />,
];
