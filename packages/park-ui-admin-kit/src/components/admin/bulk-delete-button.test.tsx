// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { render, screen } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import {
  CoreAdminContext,
  type I18nProvider,
  ListContextProvider,
  memoryStore,
  ResourceContextProvider,
  ResourceDefinitionContextProvider,
  useList,
} from 'ra-core';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { createI18nProvider, i18nProvider } from '../../lib/i18nProvider';
import { defaultMessages } from '../../lib/messages';
import { BulkDeleteButton } from './bulk-delete-button';

const posts = [
  { id: 1, title: 'War and Peace' },
  { id: 2, title: 'Pride and Prejudice' },
];

function SelectedList({ children }: { children: ReactNode }) {
  const list = useList({ data: posts });
  return <ListContextProvider value={list}>{children}</ListContextProvider>;
}

function Wrapper({
  children,
  provider = i18nProvider,
}: {
  children: ReactNode;
  provider?: I18nProvider;
}) {
  return (
    <CoreAdminContext
      dataProvider={fakeRestProvider({ posts })}
      i18nProvider={provider}
      store={memoryStore()}
    >
      <ResourceDefinitionContextProvider
        definitions={{ posts: { name: 'posts' } }}
      >
        <ResourceContextProvider value="posts">
          <SelectedList>{children}</SelectedList>
        </ResourceContextProvider>
      </ResourceDefinitionContextProvider>
    </CoreAdminContext>
  );
}

describe('<BulkDeleteButton />', () => {
  it('should render with the default label', () => {
    render(
      <Wrapper>
        <BulkDeleteButton />
      </Wrapper>
    );
    expect(screen.getByRole('button', { name: 'Delete' })).toBeTruthy();
  });

  it('should render with a custom label', () => {
    render(
      <Wrapper>
        <BulkDeleteButton label="Remove selected" />
      </Wrapper>
    );
    expect(
      screen.getByRole('button', { name: 'Remove selected' })
    ).toBeTruthy();
  });

  it('should render with a resource-specific label', () => {
    render(
      <Wrapper
        provider={createI18nProvider({
          ...defaultMessages,
          'resources.posts.action.delete': 'Remove posts',
        })}
      >
        <BulkDeleteButton />
      </Wrapper>
    );
    expect(screen.getByRole('button', { name: 'Remove posts' })).toBeTruthy();
  });
});
