import fakeRestDataProvider from 'ra-data-fakerest';
import { describe, expect, it, vi } from 'vitest';
import { xlsxExporter, xlsxRowsOf } from './xlsx-exporter';

const { toFile, writeExcelFile } = vi.hoisted(() => {
  const toFileMock = vi.fn((_fileName: string) => Promise.resolve());
  return {
    toFile: toFileMock,
    writeExcelFile: vi.fn((_rows: unknown) => ({ toFile: toFileMock })),
  };
});

vi.mock('write-excel-file/browser', () => ({ default: writeExcelFile }));

describe('xlsxRowsOf', () => {
  it('has a header of every column, nested ones dotted, and a row per record', () => {
    const at = new Date('2026-01-02T00:00:00Z');
    expect(
      xlsxRowsOf([
        { id: 1, title: '=1+1', author: { name: 'Ann' }, tags: ['a', 'b'], at },
        {
          id: 2,
          views: 3,
          extra: { deep: { x: true } },
          gone: null,
          meta: undefined,
        },
      ])
    ).toEqual([
      [
        'id',
        'title',
        'author.name',
        'tags',
        'at',
        'views',
        'extra.deep.x',
        'gone',
        'meta',
      ],
      [1, '=1+1', 'Ann', 'a, b', at, null, null, null, null],
      [2, null, null, null, null, 3, true, null, null],
    ]);
  });
});

describe('xlsxExporter', () => {
  it('writes the rows as <resource>.xlsx with write-excel-file, loaded when it exports', async () => {
    await xlsxExporter(
      [{ id: 1, title: 'Hello' }],
      () => Promise.resolve({}),
      fakeRestDataProvider({}),
      'posts'
    );
    expect(writeExcelFile).toHaveBeenCalledWith([
      ['id', 'title'],
      [1, 'Hello'],
    ]);
    expect(toFile).toHaveBeenCalledWith('posts.xlsx');
  });
});
