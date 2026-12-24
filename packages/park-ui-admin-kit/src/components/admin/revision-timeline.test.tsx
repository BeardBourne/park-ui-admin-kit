import { fireEvent, render, screen, within } from '@testing-library/react';
import { CoreAdminContext } from 'ra-core';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { ValueChange } from './record-changes';
import {
  RevisionComparison,
  RevisionTimeline,
  type TimelineRevision,
} from './revision-timeline';

interface PriceList extends TimelineRevision {
  prices: Readonly<Record<string, number>> | null;
}

const versions: ReadonlyArray<PriceList> = [
  {
    id: 'c',
    date: new Date('2026-11-03T09:00:00.000Z'),
    action: 'import',
    prices: { tea: 5, milk: 2 },
  },
  { id: 'b', action: 'update', prices: null },
  {
    id: 'a',
    date: new Date('2026-11-01T09:00:00.000Z'),
    action: 'create',
    message: 'First prices',
    prices: { tea: 4, milk: 2 },
  },
];

const renderIn = (children: ReactNode) =>
  render(
    <CoreAdminContext i18nProvider={i18nProvider}>{children}</CoreAdminContext>
  );

const renderPrices = (revisions = versions) =>
  renderIn(
    <RevisionTimeline
      aria-label="Prices"
      revisions={revisions}
      canOpen={({ prices }) => prices !== null}
      renderSummary={({ prices }) =>
        prices === null ? 'Its data was erased' : `Tea for ${prices.tea}`
      }
      renderDetails={({ prices }, previous) => (
        <p>
          Milk for {prices?.milk}, after version {previous?.id ?? 'none'}
        </p>
      )}
    />
  );

const entries = () =>
  within(screen.getByRole('list', { name: 'Prices' })).getAllByRole('listitem');

const entryAt = (index: number) => {
  const entry = entries()[index];
  if (entry === undefined) {
    throw new Error(`no entry ${index}`);
  }
  return entry;
};

describe('<RevisionTimeline />', () => {
  it('says of each version when it was made, by what and why, also by a kind of its own', () => {
    renderPrices();
    expect(entries()).toHaveLength(3);
    expect(entryAt(0).querySelector('time')?.dateTime).toBe(
      '2026-11-03T09:00:00.000Z'
    );
    expect(within(entryAt(0)).getByText('import')).toBeDefined();
    expect(entryAt(1).querySelector('time')).toBeNull();
    expect(within(entryAt(2)).getByText('Created')).toBeDefined();
    expect(within(entryAt(2)).getByText('First prices')).toBeDefined();
  });

  it('shows the summary of a closed entry and the details of the open one', () => {
    renderPrices();
    const toggle = within(entryAt(0)).getByRole('button', { expanded: false });
    expect(within(entryAt(0)).getByText('Tea for 5')).toBeDefined();

    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    const details = screen.getByText('Milk for 2, after version b');
    expect(toggle.getAttribute('aria-controls')).toBe(details.parentElement?.id);
    expect(within(entryAt(0)).queryByText('Tea for 5')).toBeNull();

    fireEvent.click(within(entryAt(2)).getByRole('button'));
    expect(screen.getByText('Milk for 2, after version none')).toBeDefined();
    expect(within(entryAt(0)).getByText('Tea for 5')).toBeDefined();

    fireEvent.click(within(entryAt(2)).getByRole('button'));
    expect(screen.queryByText(/^Milk for/)).toBeNull();
  });

  it('has nothing to press on an entry that cannot be opened', () => {
    renderPrices();
    expect(within(entryAt(1)).queryByRole('button')).toBeNull();
    expect(within(entryAt(1)).getByText('Its data was erased')).toBeDefined();
  });

  it('speaks of an unknown author only where others are known', () => {
    const { unmount } = renderPrices();
    expect(screen.queryByText('Unknown author')).toBeNull();
    unmount();
    renderPrices(
      versions.map((version) =>
        version.id === 'a' ? { ...version, authorName: 'Ada' } : version
      )
    );
    expect(within(entryAt(2)).getByText('Ada')).toBeDefined();
    expect(within(entryAt(0)).getByText('Unknown author')).toBeDefined();
  });
});

describe('<RevisionComparison />', () => {
  const pressed = (name: string) =>
    screen.getByRole('button', { name }).getAttribute('aria-pressed');

  it('compares with the version before at first, and with the record now when asked', () => {
    renderIn(
      <RevisionComparison>
        {(target) => <p>Compared with {target}</p>}
      </RevisionComparison>
    );
    expect(screen.getByRole('group', { name: 'Compare with' })).toBeDefined();
    expect(screen.getByText('Compared with previous')).toBeDefined();
    expect(pressed('Previous')).toBe('true');

    fireEvent.click(screen.getByRole('button', { name: 'Current' }));
    expect(screen.getByText('Compared with current')).toBeDefined();
    expect(pressed('Previous')).toBe('false');
    expect(pressed('Current')).toBe('true');
  });

  it('offers no comparison with a record that is gone', () => {
    renderIn(
      <RevisionComparison hasCurrent={false}>{() => null}</RevisionComparison>
    );
    expect(screen.getByRole('button', { name: 'Current' })).toHaveProperty(
      'disabled',
      true
    );
  });
});

describe('<ValueChange />', () => {
  it('shows a change in the words of the app, and names a missing value', () => {
    renderIn(
      <dl>
        <ValueChange label="Price of tea" before={null} after="5 a cup" />
      </dl>
    );
    expect(screen.getByRole('term').textContent).toBe('Price of tea');
    expect(screen.getByRole('definition').textContent).toBe('empty5 a cup');
    expect(screen.getByLabelText('changed to')).toBeDefined();
  });
});
