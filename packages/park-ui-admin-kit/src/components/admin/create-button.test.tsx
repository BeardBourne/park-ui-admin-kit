// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { render, screen } from '@testing-library/react';
import {
  CoreAdminContext,
  type I18nProvider,
  memoryStore,
  ResourceContextProvider,
  ResourceDefinitionContextProvider,
} from 'ra-core';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { createI18nProvider, i18nProvider } from '../../lib/i18nProvider';
import { defaultMessages } from '../../lib/messages';
import { CreateButton } from './create-button';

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
        definitions={{ posts: { name: 'posts', hasCreate: true } }}
      >
        <ResourceContextProvider value="posts">
          {children}
        </ResourceContextProvider>
      </ResourceDefinitionContextProvider>
    </CoreAdminContext>
  );
}

describe('<CreateButton />', () => {
  it('should render with the default label', () => {
    render(
      <Wrapper>
        <CreateButton />
      </Wrapper>
    );
    expect(screen.getByRole('link', { name: 'Create' })).toBeTruthy();
  });

  it('should render with a custom label', () => {
    render(
      <Wrapper>
        <CreateButton label="New Post" />
      </Wrapper>
    );
    expect(screen.getByRole('link', { name: 'New Post' })).toBeTruthy();
  });

  it('should render with a resource-specific label', () => {
    render(
      <Wrapper
        provider={createI18nProvider({
          ...defaultMessages,
          'resources.posts.action.create': 'Write a new post',
        })}
      >
        <CreateButton />
      </Wrapper>
    );
    expect(screen.getByRole('link', { name: 'Write a new post' })).toBeTruthy();
  });
});
