import { act, renderHook, waitFor } from '@testing-library/react';
import {
  CoreAdminContext,
  type DataProvider,
  RecordContextProvider,
  ResourceContextProvider,
  useCreate,
  useTakeUndoableMutation,
  useUpdate,
} from 'ra-core';
import fakeRestProvider from 'ra-data-fakerest';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { useRecordRevisions } from './use-record-revisions';
import { withRecordHistory } from './with-record-history';

const seed = () => ({
  posts: [{ id: 1, title: 'Third' }],
  revisions: [
    {
      id: 1,
      resource: 'posts',
      recordId: 1,
      date: '2026-11-01T00:00:00.000Z',
      data: { id: 1, title: 'First' },
    },
    {
      id: 2,
      resource: 'posts',
      recordId: 1,
      date: '2026-11-03T00:00:00.000Z',
      authorName: 'Jane',
      message: 'Fix',
      data: { id: 1, title: 'Third' },
    },
    {
      id: 3,
      resource: 'posts',
      recordId: 1,
      date: '2026-11-02T00:00:00.000Z',
      data: { id: 1, title: 'Second' },
    },
    {
      id: 4,
      resource: 'comments',
      recordId: 1,
      date: '2026-11-02T00:00:00.000Z',
      data: { id: 1 },
    },
    // Not a revision: no data.
    { id: 5, resource: 'posts', recordId: 1, date: '2026-11-04' },
  ],
});

const wrapperFor = (dataProvider: DataProvider) =>
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <CoreAdminContext dataProvider={dataProvider}>
        <ResourceContextProvider value="posts">
          <RecordContextProvider value={{ id: 1, title: 'Third' }}>
            {children}
          </RecordContextProvider>
        </ResourceContextProvider>
      </CoreAdminContext>
    );
  };

describe('useRecordRevisions', () => {
  it('fetches the revisions of the context record, newest first', async () => {
    const { result } = renderHook(() => useRecordRevisions(), {
      wrapper: wrapperFor(fakeRestProvider(seed())),
    });
    await waitFor(() => expect(result.current.isPending).toBe(false));
    expect(result.current.revisions.map(({ id }) => id)).toEqual([2, 3, 1]);
    expect(result.current.revisions[0]).toEqual({
      id: 2,
      resource: 'posts',
      recordId: 1,
      date: new Date('2026-11-03T00:00:00.000Z'),
      authorName: 'Jane',
      message: 'Fix',
      data: { id: 1, title: 'Third' },
    });
  });

  it('takes the record id from options', async () => {
    const { result } = renderHook(
      () => useRecordRevisions({ resource: 'comments', recordId: 1 }),
      { wrapper: wrapperFor(fakeRestProvider(seed())) }
    );
    await waitFor(() => expect(result.current.isPending).toBe(false));
    expect(result.current.revisions.map(({ id }) => id)).toEqual([4]);
  });

  it('refetches once a mutation has written a new revision', async () => {
    const dataProvider = withRecordHistory(fakeRestProvider(seed()));
    const { result } = renderHook(
      () => ({ history: useRecordRevisions(), update: useUpdate()[0] }),
      { wrapper: wrapperFor(dataProvider) }
    );
    await waitFor(() => expect(result.current.history.isPending).toBe(false));
    await result.current.update(
      'posts',
      {
        id: 1,
        data: { title: 'Fourth' },
        previousData: { id: 1, title: 'Third' },
      },
      { mutationMode: 'pessimistic' }
    );
    await waitFor(() =>
      expect(result.current.history.revisions[0]?.data).toEqual({
        id: 1,
        title: 'Fourth',
      })
    );
  });

  it('refetches after an undoable save once its undo window closes', async () => {
    const dataProvider = withRecordHistory(fakeRestProvider(seed()));
    const { result } = renderHook(
      () => ({
        history: useRecordRevisions(),
        update: useUpdate()[0],
        takeMutation: useTakeUndoableMutation(),
      }),
      { wrapper: wrapperFor(dataProvider) }
    );
    await waitFor(() => expect(result.current.history.isPending).toBe(false));
    await result.current.update(
      'posts',
      {
        id: 1,
        data: { title: 'Fourth' },
        previousData: { id: 1, title: 'Third' },
      },
      { mutationMode: 'undoable' }
    );
    const mutation = await vi.waitFor(() => {
      const taken = result.current.takeMutation();
      if (taken === undefined) {
        throw new Error('Not queued yet');
      }
      return taken;
    });
    expect(result.current.history.revisions).toHaveLength(3);
    act(() => mutation({ isUndo: false }));
    await waitFor(() =>
      expect(result.current.history.revisions[0]?.data).toEqual({
        id: 1,
        title: 'Fourth',
      })
    );
  });

  it('ignores mutations of other resources', async () => {
    const base = fakeRestProvider({ ...seed(), comments: [] });
    const getList = vi.spyOn(base, 'getList');
    const { result } = renderHook(
      () => ({ history: useRecordRevisions(), create: useCreate()[0] }),
      { wrapper: wrapperFor(base) }
    );
    await waitFor(() => expect(result.current.history.isPending).toBe(false));
    await result.current.create(
      'comments',
      { data: { body: 'Hi' } },
      { returnPromise: true }
    );
    await result.current.create(
      'posts',
      { data: { title: 'Other' } },
      { returnPromise: true }
    );
    await waitFor(() => expect(getList).toHaveBeenCalledTimes(2));
    expect(getList.mock.calls.map(([resource]) => resource)).toEqual([
      'revisions',
      'revisions',
    ]);
  });
});
