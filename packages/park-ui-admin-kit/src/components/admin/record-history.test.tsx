import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { withRecordHistory } from '../../core';
import {
  CoreAdminContext,
  RecordContextProvider,
  ResourceContextProvider,
  useGetOne,
} from 'ra-core';
import fakeRestProvider from 'ra-data-fakerest';
import { describe, expect, it } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { RecordHistory } from './record-history';

const seed = () => ({
  posts: [{ id: 1, title: 'Third' }],
  revisions: [
    {
      id: 1,
      resource: 'posts',
      recordId: 1,
      date: '2026-11-01T09:00:00.000Z',
      action: 'create',
      authorName: 'Ada',
      data: { id: 1, title: 'First' },
    },
    {
      id: 2,
      resource: 'posts',
      recordId: 1,
      date: '2026-11-02T09:00:00.000Z',
      action: 'update',
      authorName: 'Alan',
      message: 'Better title',
      data: { id: 1, title: 'Second' },
    },
    {
      id: 3,
      resource: 'posts',
      recordId: 1,
      date: '2026-11-03T09:00:00.000Z',
      action: 'update',
      data: { id: 1, title: 'Third' },
    },
  ],
});

// Reads the record like an edit page does, so a restore shows up in the context.
function PostHistory() {
  const { data } = useGetOne<{ id: number; title: string }>('posts', { id: 1 });
  return data === undefined ? null : (
    <RecordContextProvider value={data}>
      <span data-testid="title">{data.title}</span>
      <RecordHistory />
    </RecordContextProvider>
  );
}

const renderHistory = (
  posts: Array<Record<string, unknown>> = seed().posts,
  revisions: Array<Record<string, unknown>> = seed().revisions
) =>
  render(
    <CoreAdminContext
      dataProvider={withRecordHistory(fakeRestProvider({ posts, revisions }))}
      i18nProvider={i18nProvider}
    >
      <ResourceContextProvider value="posts">
        <PostHistory />
      </ResourceContextProvider>
    </CoreAdminContext>
  );

const entries = () =>
  screen
    .getAllByRole('listitem')
    .map((item) => item.querySelector('button'))
    .filter((button) => button !== null);

describe('<RecordHistory />', () => {
  it('lists revisions newest first, with author and message', async () => {
    renderHistory();
    await waitFor(() => expect(entries()).toHaveLength(3));
    const texts = entries().map((entry) => entry.textContent);
    expect(texts[0]).toContain('Unknown author');
    expect(texts[1]).toContain('Alan');
    expect(texts[1]).toContain('Better title');
    expect(texts[2]).toContain('Created');
  });

  it('keeps a revision whose action is a kind of the server’s own', async () => {
    const { revisions } = seed();
    renderHistory(undefined, [
      ...revisions,
      {
        id: 4,
        resource: 'posts',
        recordId: 1,
        date: '2026-11-04T09:00:00.000Z',
        action: 'import',
        data: { id: 1, title: 'Third' },
      },
    ]);
    await waitFor(() => expect(entries()).toHaveLength(4));
    expect(entries()[0]?.textContent).toContain('import');
  });

  it('shows what a revision changed, or how it differs from now', async () => {
    renderHistory();
    await waitFor(() => expect(entries()).toHaveLength(3));
    fireEvent.click(screen.getByText('Better title'));
    expect(screen.getByText('First')).toBeTruthy();
    expect(screen.getByText('Second')).toBeTruthy();

    fireEvent.click(screen.getByText('Current'));
    expect(screen.queryByText('First')).toBeNull();
    expect(screen.getAllByText('Third').length).toBeGreaterThan(0);
  });

  it('names fields a restore would keep instead of listing them against the current record', async () => {
    renderHistory([{ id: 1, title: 'Third', category: 'Guides' }]);
    await waitFor(() => expect(entries()).toHaveLength(3));
    fireEvent.click(screen.getByText('Better title'));
    expect(screen.queryByText(/Kept as they are now/)).toBeNull();

    fireEvent.click(screen.getByText('Current'));
    expect(screen.getByText(/Kept as they are now/)).toBeTruthy();
    expect(screen.queryByText('Guides')).toBeNull();
    expect(screen.getAllByText('Third').length).toBeGreaterThan(0);
  });

  it('restores a revision after confirmation', async () => {
    renderHistory();
    await waitFor(() => expect(entries()).toHaveLength(3));
    fireEvent.click(screen.getByText('Better title'));
    fireEvent.click(
      screen.getByRole('button', { name: 'Restore this version' })
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Confirm' }));
    await waitFor(() =>
      expect(screen.getByTestId('title').textContent).toBe('Second')
    );
    await waitFor(() => expect(entries()).toHaveLength(4));
    expect(entries()[0]?.textContent).toContain('Restored the version of');
  });
});
