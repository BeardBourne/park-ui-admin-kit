import { render, screen, waitFor } from '@testing-library/react';
import fakeRestProvider from 'ra-data-fakerest';
import { memoryStore, Resource, TestMemoryRouter } from 'ra-core';
import { describe, expect, it, vi } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { Admin } from './admin';
import { EditGuesser } from './edit-guesser';

const dataProvider = fakeRestProvider({
  products: [
    {
      id: 1,
      name: 'Analytical Engine kit',
      price: 129.5,
      variants: [{ sku: 'AE-S' }, { sku: 'AE-L' }],
    },
  ],
});

function TestEditGuesser({ enableLog = false }: { enableLog?: boolean }) {
  return (
    <TestMemoryRouter initialEntries={['/products/1']}>
      <Admin
        dataProvider={dataProvider}
        i18nProvider={i18nProvider}
        store={memoryStore()}
      >
        <Resource
          name="products"
          edit={<EditGuesser enableLog={enableLog} />}
        />
      </Admin>
    </TestMemoryRouter>
  );
}

describe('<EditGuesser />', () => {
  it('should edit arrays of objects with an ArrayInput of inferred sub-inputs', async () => {
    render(<TestEditGuesser />);
    await waitFor(() =>
      expect(screen.getAllByDisplayValue(/^AE-/)).toHaveLength(2)
    );
    expect(screen.getByDisplayValue('AE-S').getAttribute('name')).toBe(
      'variants.0.sku'
    );
    expect(screen.queryByDisplayValue(/object Object/)).toBeNull();
  });

  it('should edit numbers with a number input', async () => {
    render(<TestEditGuesser />);
    const price = await screen.findByDisplayValue('129.5');
    expect(price.getAttribute('type')).toBe('number');
  });

  it('should log the code of the guessed edit view', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    render(<TestEditGuesser enableLog />);
    await waitFor(() => expect(log).toHaveBeenCalled());
    const code = String(log.mock.calls.at(0)?.at(0));
    log.mockRestore();
    expect(code).toContain(
      "import { ArrayInput, Edit, NumberInput, SimpleForm, SimpleFormIterator, TextInput } from 'park-ui-admin-kit';"
    );
    expect(code).toContain(`<ArrayInput source="variants">
                <SimpleFormIterator inline>
                    <TextInput source="sku" />
                </SimpleFormIterator>
            </ArrayInput>`);
  });
});
