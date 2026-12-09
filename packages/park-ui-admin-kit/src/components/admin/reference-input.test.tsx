import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import {
  CoreAdminContext,
  Form,
  Resource,
  ResourceContextProvider,
} from 'ra-core';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { ReferenceArrayInput } from './reference-array-input';
import { ReferenceInput } from './reference-input';

const dataProvider = fakeRestProvider({
  authors: [
    { id: 1, name: 'Ada Lovelace' },
    { id: 2, name: 'Alan Turing' },
    { id: 3, name: 'Grace Hopper' },
  ],
  tags: [
    { id: 1, name: 'News' },
    { id: 2, name: 'Tech' },
  ],
});

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <CoreAdminContext dataProvider={dataProvider} i18nProvider={i18nProvider}>
      <Resource name="authors" recordRepresentation="name" />
      <Resource name="tags" recordRepresentation="name" />
      <ResourceContextProvider value="posts">
        <Form record={{ id: 1, author_id: 2, tag_ids: [2] }}>{children}</Form>
      </ResourceContextProvider>
    </CoreAdminContext>
  );
}

describe('<ReferenceInput />', () => {
  it('should render an autocomplete of the referenced records', async () => {
    render(<ReferenceInput source="author_id" reference="authors" />, {
      wrapper: Wrapper,
    });
    const combobox = screen.getByRole('combobox', { name: 'Author' });
    await waitFor(() =>
      expect(combobox).toHaveProperty('value', 'Alan Turing')
    );

    fireEvent.click(combobox);

    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(3));
  });
});

describe('<ReferenceArrayInput />', () => {
  it('should render the selected referenced records and offer the others', async () => {
    render(<ReferenceArrayInput source="tag_ids" reference="tags" />, {
      wrapper: Wrapper,
    });
    expect(await screen.findByText('Tech')).toBeTruthy();

    fireEvent.click(screen.getByRole('combobox', { name: 'Tag' }));

    await waitFor(() =>
      expect(
        screen.getAllByRole('option').map((option) => option.textContent)
      ).toEqual(['News'])
    );
  });
});
