import { describe, expect, it } from 'vitest';
import { planRestore } from './plan-restore';
import type { Revision } from './revision';

const revision: Revision = {
  id: 7,
  resource: 'posts',
  recordId: 1,
  date: new Date('2026-11-01T00:00:00.000Z'),
  data: {
    id: 1,
    title: 'Old',
    seo: { description: 'old' },
    updatedAt: '2026-11-01',
  },
};

const current = {
  id: 1,
  title: 'New',
  seo: { description: 'new', keywords: 'added later' },
  category: 'tech',
  updatedAt: '2026-12-01',
};

describe('planRestore', () => {
  it('keeps fields the record gained since the revision by default', () => {
    expect(planRestore(current, revision)).toEqual({
      data: {
        id: 1,
        title: 'Old',
        seo: { description: 'old' },
        category: 'tech',
        updatedAt: '2026-11-01',
      },
      changes: [
        { path: ['title'], kind: 'changed', before: 'New', after: 'Old' },
        {
          path: ['seo', 'description'],
          kind: 'changed',
          before: 'new',
          after: 'old',
        },
        {
          path: ['seo', 'keywords'],
          kind: 'removed',
          before: 'added later',
          after: undefined,
        },
        {
          path: ['updatedAt'],
          kind: 'changed',
          before: '2026-12-01',
          after: '2026-11-01',
        },
      ],
      keptFields: ['category'],
    });
  });

  it('clears fields the record gained since with missingFields: clear', () => {
    const plan = planRestore(current, revision, { missingFields: 'clear' });
    expect(plan.data).toMatchObject({ category: null });
    expect(plan.changes).toContainEqual({
      path: ['category'],
      kind: 'removed',
      before: 'tech',
      after: null,
    });
    expect(plan.keptFields).toEqual([]);
  });

  it('leaves omitted fields at their current value', () => {
    const plan = planRestore(current, revision, {
      omitFields: ['updatedAt', 'createdAt'],
    });
    expect(plan.data).toEqual({
      id: 1,
      title: 'Old',
      seo: { description: 'old' },
      category: 'tech',
      updatedAt: '2026-12-01',
    });
    expect(plan.changes.map(({ path }) => path)).toEqual([
      ['title'],
      ['seo', 'description'],
      ['seo', 'keywords'],
    ]);
    expect(plan.keptFields).toEqual(['updatedAt', 'category']);
  });

  it('keeps omitted fields even when clearing missing ones', () => {
    const plan = planRestore(
      { id: 1, title: 'New', updatedBy: 'jane' },
      { ...revision, data: { id: 1, title: 'Old' } },
      { missingFields: 'clear', omitFields: ['updatedBy'] }
    );
    expect(plan.data).toEqual({ id: 1, title: 'Old', updatedBy: 'jane' });
    expect(plan.keptFields).toEqual(['updatedBy']);
  });

  it('never restores the id', () => {
    const plan = planRestore(current, {
      ...revision,
      data: { ...revision.data, id: 99 },
    });
    expect(plan.data.id).toBe(1);
    expect(plan.keptFields).toEqual(['category']);
  });

  it('reports no changes when the record already matches', () => {
    expect(
      planRestore({ ...revision.data, category: 'tech' }, revision)
    ).toMatchObject({ changes: [], keptFields: ['category'] });
  });

  it('writes the revision as is when the current record is unknown', () => {
    expect(planRestore(undefined, revision)).toMatchObject({
      data: revision.data,
      keptFields: [],
    });
  });
});
