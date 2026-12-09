import {
  useRevisionMessage,
  withRecordHistory,
} from '../src/core';
import { css } from 'park-ui-admin-kit/css';
import fakeRestProvider from 'ra-data-fakerest';
import { combineDataProviders, type DataProvider, Resource } from 'ra-core';
import {
  BooleanInput,
  DataTable,
  Edit,
  List,
  RecordField,
  RecordHistory,
  RecordHistoryButton,
  SelectInput,
  Show,
  SimpleForm,
  TextInput,
} from '../src';

// Record history on an `articles` resource. Its edit page shows the timeline beside the form; its show page opens it
// in a drawer. Saves go through `withRecordHistory`, so each one adds a revision. Articles and their revisions live in
// a provider of their own, combined with the rest of the demo's. Article 1 gained `category` after its last revision,
// as a schema migration would add it: restoring an old version keeps it.
const articleV1 = {
  id: 1,
  title: 'Record history',
  body: 'Every save keeps a copy.',
  status: 'draft',
  featured: false,
  seo: { description: 'History for ra-core' },
};

const articleV2 = {
  ...articleV1,
  body: 'Every save keeps a full copy of the record.',
  status: 'published',
  seo: { description: 'Who changed what, and when' },
};

const historyData = {
  articles: [
    { ...articleV2, category: 'Guides' },
    {
      id: 2,
      title: 'Undo for everyone',
      body: 'Restore any earlier version.',
      status: 'draft',
      featured: true,
      category: 'News',
      seo: { description: 'Restoring revisions' },
    },
  ],
  revisions: [
    {
      id: 1,
      resource: 'articles',
      recordId: 1,
      date: '2026-11-20T09:12:00.000Z',
      action: 'create',
      authorId: 'ada',
      authorName: 'Ada Lovelace',
      data: articleV1,
    },
    {
      id: 2,
      resource: 'articles',
      recordId: 1,
      date: '2026-11-28T16:40:00.000Z',
      action: 'update',
      authorId: 'alan',
      authorName: 'Alan Turing',
      message: 'Publish, with a longer body',
      data: articleV2,
    },
  ],
};

const historyResources = new Set(['articles', 'revisions']);

// An app passes `authProvider.getIdentity`; this is the demo's signed-in user.
const getIdentity = () => Promise.resolve({ id: 'demo', fullName: 'Jane Doe' });

const articlesProvider = withRecordHistory(
  fakeRestProvider(historyData, true),
  { resources: ['articles'], getIdentity }
);

export const versioned = (dataProvider: DataProvider) =>
  combineDataProviders((resource) =>
    historyResources.has(resource) ? articlesProvider : dataProvider
  );

const statuses = [
  { id: 'draft', name: 'Draft' },
  { id: 'published', name: 'Published' },
];

const aside = css({
  borderColor: 'border',
  borderRadius: 'l3',
  borderWidth: '1px',
  p: '4',
  w: { md: '96' },
});

const fields = css({ display: 'flex', flexDirection: 'column', gap: '4' });

function RevisionMessageInput() {
  const { source } = useRevisionMessage();
  return (
    <TextInput
      source={source}
      label="Change message"
      helperText="Saved with this version in the history."
    />
  );
}

function ArticleList() {
  return (
    <List>
      <DataTable>
        <DataTable.Col source="id" />
        <DataTable.Col source="title" />
        <DataTable.Col source="status" />
      </DataTable>
    </List>
  );
}

function ArticleEdit() {
  return (
    <Edit
      redirect={false}
      aside={
        <aside className={aside}>
          <RecordHistory />
        </aside>
      }
    >
      <SimpleForm>
        <TextInput source="title" />
        <TextInput source="body" multiline />
        <SelectInput source="status" choices={statuses} />
        <BooleanInput source="featured" />
        <TextInput source="category" />
        <TextInput source="seo.description" label="SEO description" />
        <RevisionMessageInput />
      </SimpleForm>
    </Edit>
  );
}

function ArticleShow() {
  return (
    <Show actions={<RecordHistoryButton />}>
      <div className={fields}>
        <RecordField source="title" />
        <RecordField source="body" />
        <RecordField source="status" />
        <RecordField source="category" />
      </div>
    </Show>
  );
}

export const historyResource = (
  <Resource
    name="articles"
    list={ArticleList}
    edit={ArticleEdit}
    show={ArticleShow}
    recordRepresentation="title"
  />
);
