/// <reference types="vite/client" />
import { css } from 'park-ui-admin-kit/css';
import fakeRestProvider from 'ra-data-fakerest';
import { accessControl } from '../src/core';
import { type AuthProvider, Resource } from 'ra-core';
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Admin,
  BooleanField,
  BooleanInput,
  Confirm,
  Edit,
  NumberField,
  RecordField,
  SelectInput,
  Show,
  SimpleForm,
  TextInput,
} from '../src';
import { Button } from '../src/components/ui/button';
import { dialogFormsData, dialogFormsResource } from './dialog-forms';
import { fieldsData, fieldsResources } from './fields';
import { guessersData, guessersResource } from './guessers';
import { historyResource, versioned } from './history';
import { commentsResource, inputsData } from './inputs';
import { i18nProvider } from './languages';
import { morePosts, PostList } from './list-tools';
import {
  recordActionsData,
  recordActionsResource,
  withMemberActions,
} from './record-actions';
import { demoPermissions, scopeData, scopeResource, scopeRules } from './scope';
import { showViewsData, showViewsResources } from './show-views';
import './index.css';

// A plain app on the stock Park UI theme (`panda/stock`): what the kit looks like with no design system of its own.
const dataProvider = fakeRestProvider(
  {
    posts: [
      {
        id: 1,
        title: 'Hello world',
        body: 'The first post.',
        views: 120,
        published: true,
        category: 'news',
      },
      {
        id: 2,
        title: 'Second post',
        body: 'Another one.',
        views: 42,
        published: false,
        category: 'tech',
      },
      {
        id: 3,
        title: 'Park UI',
        body: 'Ark UI, styled.',
        views: 7,
        published: true,
        category: 'tech',
      },
      ...morePosts,
    ],
    ...dialogFormsData,
    ...fieldsData,
    ...inputsData,
    ...guessersData,
    ...recordActionsData,
    ...showViewsData,
    ...scopeData,
  },
  true
);

// Signed in as a fixed user, so the user menu shows.
const authProvider: AuthProvider = {
  login: () => Promise.resolve(),
  logout: () => Promise.resolve(),
  checkAuth: () => Promise.resolve(),
  checkError: () => Promise.resolve(),
  getIdentity: () => Promise.resolve({ id: 'demo', fullName: 'Jane Doe' }),
  ...accessControl({
    getPermissions: () => Promise.resolve(demoPermissions),
    rules: scopeRules,
  }),
};

const categories = [
  { id: 'news', name: 'News' },
  { id: 'tech', name: 'Tech' },
];

const asideClass = css({
  borderRadius: 'l3',
  borderWidth: '1px',
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
  p: '4',
  w: { md: '72' },
});

const asideTitleClass = css({ fontWeight: 'semibold' });

// Shown beside the post's edit and show views (below them on narrow screens), reading the same record.
function PostAside() {
  return (
    <div className={asideClass}>
      <h3 className={asideTitleClass}>Stats</h3>
      <RecordField source="views" field={NumberField} />
      <RecordField source="published" field={BooleanField} />
    </div>
  );
}

function PostEdit() {
  return (
    <Edit aside={<PostAside />}>
      <SimpleForm>
        <TextInput source="title" />
        <TextInput
          source="body"
          multiline
          helperText="Shown under the title."
        />
        <SelectInput source="category" choices={categories} />
        <BooleanInput source="published" />
      </SimpleForm>
    </Edit>
  );
}

// Nothing in the kit opens `Confirm` by itself yet; this shows it.
function ArchiveButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Archive
      </Button>
      <Confirm
        isOpen={open}
        title="Archive this post?"
        content="It disappears from the list."
        confirmColor="warning"
        onClose={() => setOpen(false)}
        onConfirm={() => setOpen(false)}
      />
    </>
  );
}

const showFieldsClass = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
});

function PostShow() {
  return (
    <Show actions={<ArchiveButton />} aside={<PostAside />}>
      <div className={showFieldsClass}>
        <RecordField source="title" />
        <RecordField source="body" />
      </div>
    </Show>
  );
}

const root = document.getElementById('root');
if (root !== null) {
  createRoot(root).render(
    <StrictMode>
      <Admin
        dataProvider={withMemberActions(versioned(dataProvider))}
        authProvider={authProvider}
        i18nProvider={i18nProvider}
      >
        <Resource
          name="posts"
          list={PostList}
          edit={PostEdit}
          show={PostShow}
        />
        {fieldsResources}
        <Resource name="comments" {...commentsResource} />
        {guessersResource}
        {dialogFormsResource}
        {historyResource}
        {recordActionsResource}
        {showViewsResources}
        {scopeResource}
      </Admin>
    </StrictMode>
  );
}
