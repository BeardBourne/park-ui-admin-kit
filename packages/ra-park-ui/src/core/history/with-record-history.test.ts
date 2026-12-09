import type { DataProvider } from 'ra-core';
import fakeRestProvider from 'ra-data-fakerest';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { withRecordHistory } from './with-record-history';

const storedSchema = z.array(z.record(z.string(), z.unknown()));

const fixedDate = new Date('2026-12-01T10:00:00.000Z');

const setup = (options: Parameters<typeof withRecordHistory>[1] = {}) => {
  const base = fakeRestProvider({
    posts: [{ id: 1, title: 'Hello', views: 1 }],
    tags: [{ id: 1, name: 'news' }],
    revisions: [],
  });
  const dataProvider = withRecordHistory(base, {
    now: () => fixedDate,
    getIdentity: () => Promise.resolve({ id: 'u1', fullName: 'Jane Doe' }),
    ...options,
  });
  const revisions = () =>
    base
      .getList('revisions', {
        pagination: { page: 1, perPage: 100 },
        sort: { field: 'id', order: 'ASC' },
        filter: {},
      })
      .then(({ data }) => storedSchema.parse(data));
  return { base, dataProvider, revisions };
};

describe('withRecordHistory', () => {
  it('writes a full snapshot after an update', async () => {
    const { dataProvider, revisions } = setup();
    const result = await dataProvider.update<{ id: number }>('posts', {
      id: 1,
      data: { title: 'Hi' },
      previousData: { id: 1, title: 'Hello', views: 1 },
      meta: { revisionMessage: 'Shorter title' },
    });
    expect(result.data).toEqual({ id: 1, title: 'Hi', views: 1 });
    // The provider's own record, as stored: the date is still a string here.
    expect(await revisions()).toEqual([
      {
        id: 0,
        resource: 'posts',
        recordId: 1,
        date: '2026-12-01T10:00:00.000Z',
        action: 'update',
        authorId: 'u1',
        authorName: 'Jane Doe',
        message: 'Shorter title',
        data: { id: 1, title: 'Hi', views: 1 },
      },
    ]);
  });

  it('writes revisions for create and delete', async () => {
    const { dataProvider, revisions } = setup();
    const { data } = await dataProvider.create<{ title: string }>('posts', {
      data: { title: 'New' },
    });
    await dataProvider.delete('posts', { id: 2, previousData: data });
    const stored = await revisions();
    expect(
      stored.map(({ action, recordId, data: snapshot }) => ({
        action,
        recordId,
        snapshot,
      }))
    ).toEqual([
      { action: 'create', recordId: 2, snapshot: { id: 2, title: 'New' } },
      { action: 'delete', recordId: 2, snapshot: { id: 2, title: 'New' } },
    ]);
  });

  it('only tracks the listed resources, and never the history resource', async () => {
    const { dataProvider, revisions } = setup({ resources: ['posts'] });
    await dataProvider.update('tags', {
      id: 1,
      data: { name: 'tech' },
      previousData: { id: 1, name: 'news' },
    });
    await dataProvider.create('revisions', {
      data: { resource: 'posts', recordId: 1, date: '', data: {} },
    });
    expect(await revisions()).toHaveLength(1);
  });

  it('leaves the author out without an identity', async () => {
    const { dataProvider, revisions } = setup({
      getIdentity: () => Promise.reject(new Error('signed out')),
    });
    await dataProvider.update('posts', {
      id: 1,
      data: { views: 2 },
      previousData: { id: 1, title: 'Hello', views: 1 },
    });
    const [revision] = await revisions();
    expect(revision).not.toHaveProperty('authorId');
    expect(revision).not.toHaveProperty('authorName');
    expect(revision).not.toHaveProperty('message');
  });

  it('still resolves the mutation when the revision cannot be written', async () => {
    const onRevisionError = vi.fn();
    const failing: DataProvider = {
      ...fakeRestProvider({ posts: [{ id: 1, title: 'Hello' }] }),
      create: () => Promise.reject(new Error('no revisions resource')),
    };
    const dataProvider = withRecordHistory(failing, { onRevisionError });
    const result = await dataProvider.update<{ id: number }>('posts', {
      id: 1,
      data: { title: 'Hi' },
      previousData: { id: 1, title: 'Hello' },
    });
    expect(result.data).toEqual({ id: 1, title: 'Hi' });
    expect(onRevisionError).toHaveBeenCalledWith(
      new Error('no revisions resource')
    );
  });

  it('keeps the other methods of the provider', async () => {
    const { dataProvider } = setup();
    const { data } = await dataProvider.getOne<{ id: number }>('posts', {
      id: 1,
    });
    expect(data).toEqual({ id: 1, title: 'Hello', views: 1 });
  });
});
