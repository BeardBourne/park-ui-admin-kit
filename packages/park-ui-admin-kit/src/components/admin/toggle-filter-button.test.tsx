import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import { memoryStore, Resource, TestMemoryRouter } from 'ra-core';
import { describe, expect, it } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { Admin } from './admin';
import { DataTable } from './data-table';
import { List } from './list';
import { ToggleFilterButton } from './toggle-filter-button';

const posts = [
  { id: 1, title: 'Draft post', status: 'draft' },
  { id: 2, title: 'Live post', status: 'published' },
];

function PostList() {
  return (
    <List
      actions={
        <ToggleFilterButton label="Published" value={{ status: 'published' }} />
      }
    >
      <DataTable bulkActionButtons={false}>
        <DataTable.Col source="title" />
      </DataTable>
    </List>
  );
}

function Wrapper() {
  return (
    <TestMemoryRouter initialEntries={['/posts']}>
      <Admin
        dataProvider={fakeRestProvider({ posts })}
        i18nProvider={i18nProvider}
        store={memoryStore()}
      >
        <Resource name="posts" list={PostList} />
      </Admin>
    </TestMemoryRouter>
  );
}

describe('<ToggleFilterButton />', () => {
  it('should apply its filter, then remove it', async () => {
    render(<Wrapper />);
    expect(await screen.findByText('Draft post')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Published' }));
    await waitFor(() => expect(screen.queryByText('Draft post')).toBeNull());
    expect(screen.getByText('Live post')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Published' }));
    expect(await screen.findByText('Draft post')).toBeTruthy();
  });

  it('should leave its width to the caller', async () => {
    render(<Wrapper />);
    const button = await screen.findByRole('button', { name: 'Published' });
    expect(button.classList.contains('w_full')).toBe(false);
  });
});
