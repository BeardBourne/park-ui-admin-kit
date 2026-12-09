import { act, renderHook, waitFor } from '@testing-library/react';
import {
  CoreAdminContext,
  RecordContextProvider,
  useGetOne,
  useNotificationContext,
} from 'ra-core';
import fakeRestProvider from 'ra-data-fakerest';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import type { Revision } from './revision';
import {
  type UseRestoreRevisionOptions,
  useRestoreRevision,
} from './use-restore-revision';
import { withRecordHistory } from './with-record-history';

interface Post {
  id: number;
  title: string;
  subtitle: string | null;
}

const current: Post = { id: 1, title: 'New', subtitle: 'Added later' };

const revision: Revision = {
  id: 7,
  resource: 'posts',
  recordId: 1,
  date: new Date('2026-11-01T00:00:00.000Z'),
  data: { id: 1, title: 'Old' },
};

const setup = (options?: UseRestoreRevisionOptions) => {
  const base = fakeRestProvider({ posts: [current], revisions: [] });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <CoreAdminContext dataProvider={withRecordHistory(base)}>
      <RecordContextProvider value={current}>{children}</RecordContextProvider>
    </CoreAdminContext>
  );
  const { result } = renderHook(
    () => ({
      ...useRestoreRevision(options),
      post: useGetOne<Post>('posts', { id: 1 }).data,
      notifications: useNotificationContext().notifications,
    }),
    { wrapper }
  );
  return { base, result };
};

describe('useRestoreRevision', () => {
  it('overwrites the record with the revision data, keeping newer fields, and notifies', async () => {
    const { base, result } = setup();
    await waitFor(() => expect(result.current.post).toEqual(current));
    act(() => {
      result.current.restore(revision, { message: 'Back to the old title' });
    });
    await waitFor(() =>
      expect(result.current.post).toEqual({
        id: 1,
        title: 'Old',
        subtitle: 'Added later',
      })
    );
    expect(result.current.notifications.map(({ message }) => message)).toEqual([
      'ra_park_ui.history.restored',
    ]);
    const { data } = await base.getList('revisions', {
      pagination: { page: 1, perPage: 10 },
      sort: { field: 'id', order: 'ASC' },
      filter: {},
    });
    expect(data).toMatchObject([
      { action: 'update', message: 'Back to the old title' },
    ]);
  });

  it('clears newer fields with missingFields: clear', async () => {
    const { result } = setup({ missingFields: 'clear' });
    await waitFor(() => expect(result.current.post).toEqual(current));
    act(() => {
      result.current.restore(revision);
    });
    await waitFor(() =>
      expect(result.current.post).toEqual({
        id: 1,
        title: 'Old',
        subtitle: null,
      })
    );
  });

  it('plans the restore against the record context', () => {
    const { result } = setup({ omitFields: ['title'] });
    expect(result.current.plan(revision)).toEqual({
      data: { id: 1, title: 'New', subtitle: 'Added later' },
      changes: [],
      keptFields: ['title', 'subtitle'],
    });
  });
});
