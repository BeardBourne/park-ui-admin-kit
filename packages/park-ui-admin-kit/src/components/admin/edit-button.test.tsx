// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { render, screen } from '@testing-library/react';
import {
  CoreAdminContext,
  type I18nProvider,
  memoryStore,
  RecordContextProvider,
  ResourceContextProvider,
  ResourceDefinitionContextProvider,
} from 'ra-core';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { createI18nProvider, i18nProvider } from '../../lib/i18nProvider';
import { defaultMessages } from '../../lib/messages';
import { EditButton } from './edit-button';

function Wrapper({
  children,
  provider = i18nProvider,
}: {
  children: ReactNode;
  provider?: I18nProvider;
}) {
  return (
    <CoreAdminContext i18nProvider={provider} store={memoryStore()}>
      <ResourceDefinitionContextProvider
        definitions={{ posts: { name: 'posts', hasEdit: true } }}
      >
        <ResourceContextProvider value="posts">
          <RecordContextProvider value={{ id: 1, title: 'War and Peace' }}>
            {children}
          </RecordContextProvider>
        </ResourceContextProvider>
      </ResourceDefinitionContextProvider>
    </CoreAdminContext>
  );
}

describe('<EditButton />', () => {
  it('should render with the default label', () => {
    render(
      <Wrapper>
        <EditButton />
      </Wrapper>
    );
    expect(screen.getByRole('link', { name: 'Edit' })).toBeTruthy();
  });

  it('should render with a custom label', () => {
    render(
      <Wrapper>
        <EditButton label="Modify" />
      </Wrapper>
    );
    expect(screen.getByRole('link', { name: 'Modify' })).toBeTruthy();
  });

  it('should render with a resource-specific label', () => {
    render(
      <Wrapper
        provider={createI18nProvider({
          ...defaultMessages,
          'resources.posts.action.edit': 'Edit this post',
        })}
      >
        <EditButton />
      </Wrapper>
    );
    expect(screen.getByRole('link', { name: 'Edit this post' })).toBeTruthy();
  });
});
