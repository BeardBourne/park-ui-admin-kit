// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { css } from 'park-ui-admin-kit/css';
import { CoreAdminContext, Form, ResourceContextProvider } from 'ra-core';
import { type ReactNode, useState } from 'react';
import { describe, expect, it } from 'vitest';
import { useCreateSuggestionContext } from '../../hooks/useSupportCreateSuggestion';
import { i18nProvider } from '../../lib/i18nProvider';
import { AutocompleteArrayInput } from './autocomplete-array-input';

const initialChoices = [
  { id: 'tech', name: 'Tech' },
  { id: 'news', name: 'News' },
  { id: 'lifestyle', name: 'Lifestyle' },
  { id: 'people', name: 'People' },
];

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <CoreAdminContext i18nProvider={i18nProvider}>
      <ResourceContextProvider value="posts">
        <Form record={{ id: 1, tags: ['tech'] }}>{children}</Form>
      </ResourceContextProvider>
    </CoreAdminContext>
  );
}

const searchInput = () => screen.getByRole('combobox');

const options = () => screen.queryAllByRole('option');

function OnCreate() {
  const [choices, setChoices] = useState(initialChoices);
  return (
    <AutocompleteArrayInput
      source="tags"
      choices={choices}
      createItemLabel="ra.action.create_item"
      createLabel="Start typing to create a new tag"
      onCreate={(filter = '') => {
        const newChoice = { id: filter, name: filter };
        setChoices((previous) => [...previous, newChoice]);
        return newChoice;
      }}
    />
  );
}

function CreateTag() {
  const { filter, onCancel, onCreate } = useCreateSuggestionContext();
  const [name, setName] = useState(filter ?? '');
  return (
    <dialog open aria-label="Create a tag">
      <label>
        New tag name
        <input value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <button type="button" onClick={() => onCreate({ id: name, name })}>
        Save tag
      </button>
      <button type="button" onClick={onCancel}>
        Cancel
      </button>
    </dialog>
  );
}

function Create() {
  const [choices, setChoices] = useState(initialChoices);
  return (
    <AutocompleteArrayInput
      source="tags"
      choices={choices}
      createItemLabel="ra.action.create_item"
      create={<CreateTag />}
      // The created choice joins the choices once the create element hands it over
      onChange={(values: Array<string>) =>
        setChoices((previous) => [
          ...previous,
          ...values
            .filter((value) => !previous.some((choice) => choice.id === value))
            .map((value) => ({ id: value, name: value })),
        ])
      }
    />
  );
}

describe('<AutocompleteArrayInput />', () => {
  it('should render the selected choices as badges', () => {
    render(
      <Wrapper>
        <AutocompleteArrayInput source="tags" choices={initialChoices} />
      </Wrapper>
    );
    expect(screen.getByText('Tech')).toBeTruthy();
    expect(screen.queryByText('News')).toBeNull();
  });

  it('should render the chips inside the control, before the search input', () => {
    render(
      <Wrapper>
        <AutocompleteArrayInput source="tags" choices={initialChoices} />
      </Wrapper>
    );
    const control = searchInput().parentElement;
    expect(control?.dataset.part).toBe('control');
    expect(control?.firstElementChild?.textContent).toBe('TechRemove');
    expect(control?.lastElementChild).toBe(searchInput());
  });

  it('should keep the chips off the border when they take several lines', () => {
    render(
      <Wrapper>
        <AutocompleteArrayInput source="tags" choices={initialChoices} />
      </Wrapper>
    );
    const control = searchInput().parentElement;
    expect(control?.classList.contains(css({ py: '1' }))).toBe(true);
  });

  it('should show the placeholder only while nothing is selected', async () => {
    render(
      <Wrapper>
        <AutocompleteArrayInput source="tags" choices={initialChoices} />
      </Wrapper>
    );
    expect(searchInput().getAttribute('placeholder')).toBeNull();
    fireEvent.keyDown(searchInput(), { key: 'Backspace' });
    await waitFor(() =>
      expect(searchInput().getAttribute('placeholder')).toBe('Search')
    );
  });

  it('should filter choices by their text label', async () => {
    render(
      <Wrapper>
        <AutocompleteArrayInput source="tags" choices={initialChoices} />
      </Wrapper>
    );
    fireEvent.click(searchInput());

    // The unselected choices
    await waitFor(() => expect(options()).toHaveLength(3));

    fireEvent.change(searchInput(), { target: { value: 'pe' } });

    await waitFor(() => expect(options()).toHaveLength(1));
    expect(options()[0]?.textContent).toBe('People');
  });

  it('should filter choices by their text label, not their value', async () => {
    render(
      <Wrapper>
        <AutocompleteArrayInput
          source="currencies"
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
    fireEvent.click(searchInput());
    await waitFor(() => expect(options()).toHaveLength(4));

    fireEvent.change(searchInput(), { target: { value: 'dollar' } });

    await waitFor(() => expect(options()).toHaveLength(3));
    expect(options().map((option) => option.textContent)).toEqual([
      'AUD - Australian Dollar',
      'USD - US Dollar',
      'NZD - New Zealand Dollar',
    ]);
  });

  it('should display a disabled create hint as long as the filter is empty', async () => {
    render(
      <Wrapper>
        <OnCreate />
      </Wrapper>
    );
    fireEvent.click(searchInput());

    // The 3 unselected choices, plus the create hint
    await waitFor(() => expect(options()).toHaveLength(4));
    const hint = options()[3];
    expect(hint?.textContent).toBe('Start typing to create a new tag');
    expect(hint?.getAttribute('aria-disabled')).toBe('true');
  });

  it('should offer to create a choice when no choice matches the filter', async () => {
    render(
      <Wrapper>
        <OnCreate />
      </Wrapper>
    );
    fireEvent.click(searchInput());
    fireEvent.change(searchInput(), { target: { value: 'gaming' } });

    // No choice matches "gaming", so only the create option remains
    await waitFor(() => expect(options()).toHaveLength(1));
    expect(options()[0]?.textContent).toBe('Create gaming');
  });

  it('should add the choice created through onCreate to the selection', async () => {
    render(
      <Wrapper>
        <OnCreate />
      </Wrapper>
    );
    fireEvent.click(searchInput());
    fireEvent.change(searchInput(), { target: { value: 'gaming' } });

    fireEvent.click(
      await screen.findByRole('option', { name: 'Create gaming' })
    );

    // The created choice is now selected, next to the initially selected one
    expect(await screen.findByText('gaming')).toBeTruthy();
    expect(screen.getByText('Tech')).toBeTruthy();
  });

  it('should add the choice created through the create element to the selection', async () => {
    render(
      <Wrapper>
        <Create />
      </Wrapper>
    );
    fireEvent.click(searchInput());
    fireEvent.change(searchInput(), { target: { value: 'gaming' } });

    fireEvent.click(
      await screen.findByRole('option', { name: 'Create gaming' })
    );

    // The create element receives the filter as default value
    const dialog = await screen.findByRole('dialog', { name: 'Create a tag' });
    expect(screen.getByLabelText('New tag name')).toHaveProperty(
      'value',
      'gaming'
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save tag' }));

    await waitFor(() => expect(dialog.isConnected).toBe(false));
    expect(await screen.findByText('gaming')).toBeTruthy();
  });

  it('should remove a choice with its remove button', async () => {
    render(
      <Wrapper>
        <AutocompleteArrayInput source="tags" choices={initialChoices} />
      </Wrapper>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    await waitFor(() => expect(screen.queryByText('Tech')).toBeNull());
  });

  it('should remove the last choice with Backspace in the empty search input', async () => {
    render(
      <Wrapper>
        <AutocompleteArrayInput source="tags" choices={initialChoices} />
      </Wrapper>
    );
    fireEvent.keyDown(searchInput(), { key: 'Backspace' });
    await waitFor(() => expect(screen.queryByText('Tech')).toBeNull());
  });
});
