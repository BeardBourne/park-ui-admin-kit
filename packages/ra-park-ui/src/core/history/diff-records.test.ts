import { describe, expect, it } from 'vitest';
import { diffRecords } from './diff-records';

describe('diffRecords', () => {
  it('returns nothing for equal records', () => {
    expect(
      diffRecords(
        { id: 1, title: 'a', tags: [1, 2], meta: { x: [{ y: 1 }] } },
        { id: 1, title: 'a', tags: [1, 2], meta: { x: [{ y: 1 }] } }
      )
    ).toEqual([]);
  });

  it('reports changed, added and removed top-level fields', () => {
    expect(
      diffRecords(
        { id: 1, title: 'a', body: 'b' },
        { id: 1, title: 'A', views: 3 }
      )
    ).toEqual([
      { path: ['title'], kind: 'changed', before: 'a', after: 'A' },
      { path: ['body'], kind: 'removed', before: 'b', after: undefined },
      { path: ['views'], kind: 'added', before: undefined, after: 3 },
    ]);
  });

  it('treats null and undefined as no value', () => {
    expect(diffRecords({ a: null }, { b: undefined })).toEqual([]);
    expect(diffRecords({ a: null }, { a: 0 })).toEqual([
      { path: ['a'], kind: 'added', before: null, after: 0 },
    ]);
    expect(diffRecords({ a: false }, { a: null })).toEqual([
      { path: ['a'], kind: 'removed', before: false, after: null },
    ]);
  });

  it('descends into nested objects', () => {
    expect(
      diffRecords(
        { address: { city: 'Tokyo', zip: '100', geo: { lat: 1, lng: 2 } } },
        { address: { city: 'Osaka', zip: '100', geo: { lat: 1, lng: 3 } } }
      )
    ).toEqual([
      {
        path: ['address', 'city'],
        kind: 'changed',
        before: 'Tokyo',
        after: 'Osaka',
      },
      { path: ['address', 'geo', 'lng'], kind: 'changed', before: 2, after: 3 },
    ]);
  });

  it('reports a whole object when it appears or disappears', () => {
    expect(diffRecords({}, { address: { city: 'Tokyo' } })).toEqual([
      {
        path: ['address'],
        kind: 'added',
        before: undefined,
        after: { city: 'Tokyo' },
      },
    ]);
  });

  it('compares arrays of objects item by item', () => {
    expect(
      diffRecords(
        {
          links: [
            { label: 'Docs', url: 'a' },
            { label: 'Blog', url: 'b' },
          ],
        },
        {
          links: [
            { label: 'Docs', url: 'A' },
            { label: 'Blog', url: 'b' },
            { label: 'New', url: 'c' },
          ],
        }
      )
    ).toEqual([
      { path: ['links', 0, 'url'], kind: 'changed', before: 'a', after: 'A' },
      {
        path: ['links', 2],
        kind: 'added',
        before: undefined,
        after: { label: 'New', url: 'c' },
      },
    ]);
  });

  it('reports a removed array item', () => {
    expect(
      diffRecords({ items: [{ a: 1 }, { a: 2 }] }, { items: [{ a: 1 }] })
    ).toEqual([
      {
        path: ['items', 1],
        kind: 'removed',
        before: { a: 2 },
        after: undefined,
      },
    ]);
  });

  it('reports arrays of other values as one value', () => {
    expect(diffRecords({ tags: [1, 2] }, { tags: [3, 1, 2] })).toEqual([
      { path: ['tags'], kind: 'changed', before: [1, 2], after: [3, 1, 2] },
    ]);
  });

  it('reports a change of shape as one value', () => {
    expect(diffRecords({ a: [{ b: 1 }] }, { a: { b: 1 } })).toEqual([
      { path: ['a'], kind: 'changed', before: [{ b: 1 }], after: { b: 1 } },
    ]);
  });

  it('compares dates by value', () => {
    expect(
      diffRecords(
        { at: new Date('2026-01-01T00:00:00Z') },
        { at: new Date('2026-01-01T00:00:00Z') }
      )
    ).toEqual([]);
  });

  it('treats a missing side as an empty record', () => {
    expect(diffRecords(undefined, { id: 1, title: 'a' })).toEqual([
      { path: ['id'], kind: 'added', before: undefined, after: 1 },
      { path: ['title'], kind: 'added', before: undefined, after: 'a' },
    ]);
    expect(diffRecords({ id: 1 }, undefined)).toEqual([
      { path: ['id'], kind: 'removed', before: 1, after: undefined },
    ]);
  });
});
