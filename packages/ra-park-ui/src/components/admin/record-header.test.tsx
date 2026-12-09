import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import { memoryStore, Resource, ShowBase, TestMemoryRouter } from 'ra-core';
import { describe, expect, it, vi } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { Admin } from './admin';
import { RecordField } from './record-field';
import { RecordHeader, type RecordHeaderProps } from './record-header';

const renderShow = (props: RecordHeaderProps) =>
  render(
    <TestMemoryRouter initialEntries={['/posts/1/show']}>
      <Admin
        dataProvider={fakeRestProvider({
          posts: [{ id: 1, title: 'Hello', status: 'draft', views: 12 }],
        })}
        i18nProvider={i18nProvider}
        store={memoryStore()}
      >
        <Resource
          name="posts"
          recordRepresentation="title"
          show={() => (
            <ShowBase>
              <RecordHeader {...props} />
            </ShowBase>
          )}
        />
      </Admin>
    </TestMemoryRouter>
  );

describe('<RecordHeader />', () => {
  it("titles the page with the record's representation and lays out its facts", async () => {
    renderShow({
      children: [
        <RecordField key="status" source="status" />,
        <RecordField key="views" source="views" label="Readers" />,
      ],
      description: <p>A note</p>,
    });
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Hello' })
    ).toBeDefined();
    expect(screen.getByText('Status')).toBeDefined();
    expect(screen.getByText('draft')).toBeDefined();
    expect(screen.getByText('Readers')).toBeDefined();
    expect(screen.getByText('12')).toBeDefined();
    expect(screen.getByText('A note')).toBeDefined();
    expect(screen.queryByRole('button', { name: 'Open menu' })).toBeNull();
  });

  it('takes a title of its own', async () => {
    renderShow({ title: 'Post #1' });
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Post #1' })
    ).toBeDefined();
  });

  it('shows its actions, and the rarer ones in a menu', async () => {
    const onArchive = vi.fn();
    renderShow({
      actions: <button type="button">Publish</button>,
      menuItems: [
        { value: 'archive', label: 'Archive', onSelect: onArchive },
        { value: 'delete', label: 'ra.action.delete', onSelect: vi.fn() },
      ],
    });
    expect(
      await screen.findByRole('button', { name: 'Publish' })
    ).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(
      await screen.findByRole('menuitem', { name: 'Delete' })
    ).toBeDefined();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Archive' }));
    await waitFor(() => expect(onArchive).toHaveBeenCalledOnce());
  });
});
