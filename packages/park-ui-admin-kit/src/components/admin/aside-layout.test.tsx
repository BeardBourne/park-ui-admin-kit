import { render, screen } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import {
  memoryStore,
  Resource,
  TestMemoryRouter,
  useListContext,
  useRecordContext,
} from 'ra-core';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { Admin } from './admin';
import { Create } from './create';
import { Edit } from './edit';
import { List } from './list';
import { Show } from './show';
import { SimpleForm } from './simple-form';
import { TextInput } from './text-input';

function RecordAside() {
  return <p>aside for {useRecordContext()?.title ?? 'no record'}</p>;
}

function ListAside() {
  return <p>aside for {useListContext().total} posts</p>;
}

const renderAt = (path: string, resource: ReactNode) =>
  render(
    <TestMemoryRouter initialEntries={[path]}>
      <Admin
        dataProvider={fakeRestProvider({ posts: [{ id: 1, title: 'Hello' }] })}
        i18nProvider={i18nProvider}
        store={memoryStore()}
      >
        {resource}
      </Admin>
    </TestMemoryRouter>
  );

describe('aside', () => {
  it('renders beside the edit form, in the record context', async () => {
    renderAt(
      '/posts/1',
      <Resource
        name="posts"
        edit={() => (
          <Edit aside={<RecordAside />}>
            <SimpleForm>
              <TextInput source="title" />
            </SimpleForm>
          </Edit>
        )}
      />
    );
    expect(await screen.findByText('aside for Hello')).toBeDefined();
    expect(screen.getByDisplayValue('Hello')).toBeDefined();
  });

  it('renders beside the show view, in the record context', async () => {
    renderAt(
      '/posts/1/show',
      <Resource
        name="posts"
        show={() => (
          <Show aside={<RecordAside />}>
            <p>main</p>
          </Show>
        )}
      />
    );
    expect(await screen.findByText('aside for Hello')).toBeDefined();
    expect(screen.getByText('main')).toBeDefined();
  });

  it('renders beside the create form, with its default record', async () => {
    renderAt(
      '/posts/create',
      <Resource
        name="posts"
        create={() => (
          <Create aside={<RecordAside />} record={{ title: 'Draft' }}>
            <SimpleForm>
              <TextInput source="title" />
            </SimpleForm>
          </Create>
        )}
      />
    );
    expect(await screen.findByText('aside for Draft')).toBeDefined();
  });

  it('renders beside the list, in the list context', async () => {
    renderAt(
      '/posts',
      <Resource
        name="posts"
        list={() => (
          <List aside={<ListAside />}>
            <p>main</p>
          </List>
        )}
      />
    );
    expect(await screen.findByText('aside for 1 posts')).toBeDefined();
  });

  it('leaves the layout alone without one', async () => {
    renderAt(
      '/posts/1/show',
      <Resource
        name="posts"
        show={() => (
          <Show>
            <p>main</p>
          </Show>
        )}
      />
    );
    const main = await screen.findByText('main');
    expect(main.parentElement?.parentElement?.querySelector('h2')).not.toBe(
      null
    );
  });
});
