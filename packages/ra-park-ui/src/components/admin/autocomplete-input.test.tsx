// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  CoreAdminContext,
  Form,
  required,
  ResourceContextProvider,
} from 'ra-core';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { ArrayInput } from './array-input';
import { AutocompleteInput } from './autocomplete-input';
import { SaveButton } from './form';
import { popupLayer } from './popup-layer';
import { SimpleFormIterator } from './simple-form-iterator';

const choices = [
  { id: 'u001', name: 'Enthusiast' },
  { id: 'u002', name: 'Football Fan' },
  { id: 'u003', name: 'VIP' },
  { id: 'u004', name: 'Musician' },
];

function Wrapper({
  children,
  record = { tag: 'u001' },
  onSubmit = () => undefined,
}: {
  children: ReactNode;
  record?: Record<string, unknown>;
  onSubmit?: (values: Record<string, unknown>) => void;
}) {
  return (
    <CoreAdminContext i18nProvider={i18nProvider}>
      <ResourceContextProvider value="users">
        <Form record={{ id: 1, ...record }} onSubmit={onSubmit}>
          {children}
          <SaveButton alwaysEnable />
        </Form>
      </ResourceContextProvider>
    </CoreAdminContext>
  );
}

const combobox = (name: string | RegExp = 'Tag') =>
  screen.getByRole('combobox', { name });

const open = (name?: string) => fireEvent.click(combobox(name));

const options = () => screen.queryAllByRole('option');

describe('<AutocompleteInput />', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should show the selected choice in the combobox', async () => {
    render(
      <Wrapper>
        <AutocompleteInput source="tag" choices={choices} />
      </Wrapper>
    );
    await waitFor(() =>
      expect(combobox()).toHaveProperty('value', 'Enthusiast')
    );
  });

  it('should leave the value unchanged when onCreate returns nothing', async () => {
    // Users cancel the prompt
    const prompt = vi.spyOn(window, 'prompt').mockReturnValue(null);
    render(
      <Wrapper>
        <AutocompleteInput
          source="tag"
          choices={choices}
          createItemLabel="ra.action.create_item"
          onCreate={(filter) => {
            const name = window.prompt('New tag name', filter);
            return name === null ? undefined : { id: name, name };
          }}
        />
      </Wrapper>
    );
    open();
    fireEvent.change(combobox(), { target: { value: 'Zola' } });
    fireEvent.click(await screen.findByRole('option', { name: 'Create Zola' }));

    await waitFor(() =>
      expect(prompt).toHaveBeenCalledWith('New tag name', 'Zola')
    );
    // Not "@@ra-create", which matches no choice and shows the placeholder
    await waitFor(() =>
      expect(combobox()).toHaveProperty('value', 'Enthusiast')
    );
  });

  it('should display the choices and a create option if supported', async () => {
    render(
      <Wrapper>
        <AutocompleteInput
          source="tag"
          choices={choices}
          create={<span />}
          createLabel="Start typing to create a new tag"
          createItemLabel="Create %{item}"
        />
      </Wrapper>
    );
    open();

    await waitFor(() => expect(options()).toHaveLength(5));
    expect(options().map((option) => option.textContent)).toEqual([
      'Enthusiast',
      'Football Fan',
      'VIP',
      'Musician',
      'Start typing to create a new tag',
    ]);

    fireEvent.change(combobox(), { target: { value: 'New Tag' } });

    await waitFor(() => expect(options()).toHaveLength(1));
    // The create option should now show the typed value
    expect(options()[0]?.textContent).toBe('Create New Tag');
  });

  it('should open its listbox above dialogs', async () => {
    render(
      <Wrapper>
        <AutocompleteInput source="tag" choices={choices} />
      </Wrapper>
    );
    open();

    const listbox = await screen.findByRole('listbox');
    expect(listbox.classList.contains(popupLayer)).toBe(true);
  });

  it('should say what it was given when no choice matches', async () => {
    render(
      <Wrapper record={{}}>
        <AutocompleteInput
          source="tag"
          choices={[]}
          noResultsText="No tags yet"
        />
      </Wrapper>
    );
    open();

    expect(await screen.findByText('No tags yet')).toBeDefined();
  });

  it('should filter choices by their text label', async () => {
    render(
      <Wrapper record={{}}>
        <AutocompleteInput
          source="currency"
          choices={[
            { code: 'AUD', label: 'AUD - Australian Dollar' },
            { code: 'EUR', label: 'EUR - Euro' },
            { code: 'USD', label: 'USD - US Dollar' },
            { code: 'NZD', label: 'NZD - New Zealand Dollar' },
          ]}
          optionValue="code"
          optionText="label"
        />
      </Wrapper>
    );
    open('Currency');
    await waitFor(() => expect(options()).toHaveLength(4));

    fireEvent.change(combobox('Currency'), { target: { value: 'dollar' } });

    await waitFor(() => expect(options()).toHaveLength(3));
    expect(options().map((option) => option.textContent)).toEqual([
      'AUD - Australian Dollar',
      'USD - US Dollar',
      'NZD - New Zealand Dollar',
    ]);
  });

  it('should display validation error when required and empty inside ArrayInput', async () => {
    render(
      <Wrapper record={{ items: [{}] }}>
        <ArrayInput source="items">
          <SimpleFormIterator>
            <AutocompleteInput
              source="tag"
              choices={choices}
              validate={required()}
            />
          </SimpleFormIterator>
        </ArrayInput>
      </Wrapper>
    );
    fireEvent.click(screen.getByRole('button', { name: /save/i }));
    expect(await screen.findByText('Required')).toBeTruthy();
  });

  it('should let users clear the value', async () => {
    render(
      <Wrapper>
        <AutocompleteInput source="tag" choices={choices} />
      </Wrapper>
    );
    await waitFor(() =>
      expect(combobox()).toHaveProperty('value', 'Enthusiast')
    );

    fireEvent.click(screen.getByRole('button', { name: 'Clear value' }));

    await waitFor(() => expect(combobox()).toHaveProperty('value', ''));
    expect(combobox().getAttribute('aria-expanded')).toBe('false');
    expect(
      screen.queryAllByRole('button', { name: 'Clear value' })
    ).toHaveLength(0);
  });

  it('should clear the value when users select the current choice again', async () => {
    render(
      <Wrapper>
        <AutocompleteInput source="tag" choices={choices} />
      </Wrapper>
    );
    open();

    fireEvent.click(await screen.findByRole('option', { name: 'Enthusiast' }));

    await waitFor(() => expect(combobox()).toHaveProperty('value', ''));
  });

  it('should not render a clear button when there is no value', () => {
    render(
      <Wrapper record={{}}>
        <AutocompleteInput source="tag" choices={choices} />
      </Wrapper>
    );
    expect(combobox()).toBeTruthy();
    expect(
      screen.queryAllByRole('button', { name: 'Clear value' })
    ).toHaveLength(0);
  });

  it('should not render a clear button when the input is required', async () => {
    render(
      <Wrapper>
        <AutocompleteInput
          source="tag"
          choices={choices}
          validate={required()}
        />
      </Wrapper>
    );
    await waitFor(() =>
      expect(combobox(/^Tag/)).toHaveProperty('value', 'Enthusiast')
    );
    expect(
      screen.queryAllByRole('button', { name: 'Clear value' })
    ).toHaveLength(0);
  });

  it('should submit the value of the chosen option', async () => {
    const onSubmit = vi.fn();
    render(
      <Wrapper onSubmit={onSubmit}>
        <AutocompleteInput source="tag" choices={choices} />
      </Wrapper>
    );
    open();
    fireEvent.click(await screen.findByRole('option', { name: 'VIP' }));
    await waitFor(() => expect(combobox()).toHaveProperty('value', 'VIP'));

    fireEvent.click(screen.getByRole('button', { name: /save/i }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ tag: 'u003' }),
        expect.anything()
      )
    );
  });
});
