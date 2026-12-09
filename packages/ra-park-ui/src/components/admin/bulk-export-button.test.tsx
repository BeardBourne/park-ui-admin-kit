// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import {
  CoreAdminContext,
  type I18nProvider,
  ListContextProvider,
  ResourceContextProvider,
  useList,
} from 'ra-core';
import { type ReactNode, useEffect } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { createI18nProvider, i18nProvider } from '../../lib/i18nProvider';
import { defaultMessages } from '../../lib/messages';
import { BulkExportButton } from './bulk-export-button';

const records = [
  { id: 1, title: 'Test Record 1' },
  { id: 2, title: 'Test Record 2' },
];

function SelectedList({ children }: { children: ReactNode }) {
  const list = useList({ data: records });
  const { onSelect } = list;

  useEffect(() => {
    onSelect([1]);
  }, [onSelect]);

  return <ListContextProvider value={list}>{children}</ListContextProvider>;
}

// Without messages, keys fall back to their default (`_`) as in sak's spec, which renders outside any i18n provider
const noMessages = createI18nProvider({});

function TestWrapper({
  children,
  provider = noMessages,
}: {
  children: ReactNode;
  provider?: I18nProvider;
}) {
  return (
    <CoreAdminContext
      dataProvider={fakeRestProvider({ records })}
      i18nProvider={provider}
    >
      <ResourceContextProvider value="records">
        <SelectedList>{children}</SelectedList>
      </ResourceContextProvider>
    </CoreAdminContext>
  );
}

describe('BulkExportButton', () => {
  it('should render export button', () => {
    render(
      <TestWrapper>
        <BulkExportButton />
      </TestWrapper>
    );

    expect(
      screen.getByRole('button', { name: 'ra.action.export' })
    ).toBeTruthy();
  });

  it('should export selected records when clicked', async () => {
    const mockBulkExport = vi.fn();

    render(
      <TestWrapper>
        <BulkExportButton exporter={mockBulkExport} />
      </TestWrapper>
    );

    fireEvent.click(screen.getByRole('button', { name: 'ra.action.export' }));

    await waitFor(() =>
      expect(mockBulkExport).toHaveBeenCalledWith(
        [{ id: 1, title: 'Test Record 1' }],
        expect.any(Function),
        expect.any(Object),
        'records'
      )
    );
  });

  it('should render with the default label', () => {
    render(
      <TestWrapper provider={i18nProvider}>
        <BulkExportButton />
      </TestWrapper>
    );
    expect(screen.getByRole('button', { name: 'Export' })).toBeTruthy();
  });

  it('should render with a custom label', () => {
    render(
      <TestWrapper provider={i18nProvider}>
        <BulkExportButton label="Download selected" />
      </TestWrapper>
    );
    expect(
      screen.getByRole('button', { name: 'Download selected' })
    ).toBeTruthy();
  });

  it('should render with a resource-specific label', () => {
    render(
      <TestWrapper
        provider={createI18nProvider({
          ...defaultMessages,
          'resources.records.action.export': 'Download records',
        })}
      >
        <BulkExportButton />
      </TestWrapper>
    );
    expect(
      screen.getByRole('button', { name: 'Download records' })
    ).toBeTruthy();
  });
});
