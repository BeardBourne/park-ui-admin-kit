// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  CoreAdminContext,
  Form,
  required,
  ResourceContextProvider,
} from 'ra-core';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { SelectInput } from './select-input';

const genders = [
  { id: 'male', label: 'He/Him' },
  { id: 'female', label: 'She/Her' },
  { id: 'nonbinary', label: 'They/Them' },
];

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <CoreAdminContext i18nProvider={i18nProvider}>
      <ResourceContextProvider value="users">
        <Form record={{ id: 1, name: 'John Doe', gender: 'male' }}>
          {children}
        </Form>
      </ResourceContextProvider>
    </CoreAdminContext>
  );
}

const trigger = () => screen.getByRole('combobox');

describe('<SelectInput />', () => {
  it('should display the label of the initially selected choice, not its value', () => {
    render(
      <Wrapper>
        <SelectInput source="gender" choices={genders} optionText="label" />
      </Wrapper>
    );
    expect(trigger().textContent).toContain('He/Him');
  });

  it('should display the label of the choice the user picks', async () => {
    render(
      <Wrapper>
        <SelectInput source="gender" choices={genders} optionText="label" />
      </Wrapper>
    );
    fireEvent.click(trigger());
    const option = await screen.findByRole('option', { name: 'They/Them' });

    fireEvent.click(option);

    await waitFor(() => expect(trigger().textContent).toContain('They/Them'));
  });

  it('should say why its value is refused', async () => {
    render(
      <Wrapper>
        <SelectInput
          source="gender"
          choices={genders}
          optionText="label"
          defaultValue=""
          validate={() => 'Not this one'}
        />
        <button type="submit">Save</button>
      </Wrapper>
    );
    expect(screen.queryByText('Not this one')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Not this one')).toBeDefined();
  });

  it('should offer to clear the value, but not one that is required', () => {
    const { rerender } = render(
      <Wrapper>
        <SelectInput source="gender" choices={genders} optionText="label" />
      </Wrapper>
    );
    const clear = { name: 'Clear value' };
    expect(screen.getByRole('button', clear)).toBeDefined();
    rerender(
      <Wrapper>
        <SelectInput
          source="gender"
          choices={genders}
          optionText="label"
          validate={required()}
        />
      </Wrapper>
    );
    expect(screen.queryByRole('button', clear)).toBeNull();
  });
});
