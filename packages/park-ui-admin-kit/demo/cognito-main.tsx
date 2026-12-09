/// <reference types="vite/client" />
import { cognitoAuthProvider } from '../src/core/cognito';
import fakeRestProvider from 'ra-data-fakerest';
import { Resource } from 'ra-core';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Admin, DataTable, List } from '../src';
import { CognitoDashboard, DemoLoginPage, demoAuth } from './cognito';
import './index.css';

// The Cognito sign-in on its own page (/cognito.html): the main demo is always signed in.
const dataProvider = fakeRestProvider(
  {
    posts: [
      { id: 1, title: 'Hello world' },
      { id: 2, title: 'Signed in' },
    ],
  },
  true
);

function PostList() {
  return (
    <List>
      <DataTable>
        <DataTable.Col source="title" />
      </DataTable>
    </List>
  );
}

const root = document.getElementById('root');
if (root !== null) {
  createRoot(root).render(
    <StrictMode>
      <Admin
        dataProvider={dataProvider}
        authProvider={cognitoAuthProvider(demoAuth)}
        loginPage={DemoLoginPage}
        dashboard={CognitoDashboard}
        requireAuth
      >
        <Resource name="posts" list={PostList} />
      </Admin>
    </StrictMode>
  );
}
