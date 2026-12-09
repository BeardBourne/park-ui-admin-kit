import { waitFor } from '@testing-library/react';
import fakeRestDataProvider from 'ra-data-fakerest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  neutralizeCsvCell,
  neutralizeCsvRecords,
  safeExporter,
} from './safe-exporter';

describe('neutralizeCsvCell', () => {
  it.each([
    '=1+1',
    '+1',
    '-1+2',
    '@SUM(A1)',
    '\t=1',
    '\r=1',
    '=HYPERLINK("http://x","y")',
  ])('prefixes %j with a quote', (value) => {
    expect(neutralizeCsvCell(value)).toBe(`'${value}`);
  });

  it.each(['plain', '', ' =1', 'a=b', '1-2', "'=1"])(
    'leaves %j as it is',
    (value) => {
      expect(neutralizeCsvCell(value)).toBe(value);
    }
  );
});

describe('neutralizeCsvRecords', () => {
  it('neutralizes nested strings and keys, and leaves other values', () => {
    const at = new Date('2026-01-02T00:00:00Z');
    expect(
      neutralizeCsvRecords([
        {
          id: 1,
          total: -5,
          ok: true,
          at,
          name: '=cmd',
          tags: ['a', '@b'],
          author: { '=key': '+x' },
        },
      ])
    ).toEqual([
      {
        id: 1,
        total: -5,
        ok: true,
        at,
        name: "'=cmd",
        tags: ['a', "'@b"],
        author: { "'=key": "'+x" },
      },
    ]);
  });
});

describe('safeExporter', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('downloads ra-core’s CSV with formula cells neutralized', async () => {
    const blobs: Array<Blob> = [];
    // jsdom has no `URL.createObjectURL`, which ra-core's `downloadCSV` hands the CSV to.
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: (blob: Blob) => {
        blobs.push(blob);
        return 'blob:csv';
      },
    });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(
      () => undefined
    );
    // Like ra-core's `defaultExporter`, it never settles (jsonexport, given a callback, doesn't): wait for the download.
    const exported = Promise.resolve(
      safeExporter(
        [
          { id: 1, title: '=HYPERLINK("http://evil","click")', views: -3 },
          { id: 2, title: 'Fine', views: 4 },
        ],
        () => Promise.resolve({}),
        fakeRestDataProvider({}),
        'posts'
      )
    );
    await waitFor(() => {
      expect(blobs).toHaveLength(1);
    });
    const csv = await blobs[0]?.text();
    expect(csv).toBe(
      'id,title,views\n1,"\'=HYPERLINK(""http://evil"",""click"")",-3\n2,Fine,4'
    );
    expect(document.querySelector('a[download="posts.csv"]')).not.toBeNull();
    expect(exported).toBeInstanceOf(Promise);
  });
});
