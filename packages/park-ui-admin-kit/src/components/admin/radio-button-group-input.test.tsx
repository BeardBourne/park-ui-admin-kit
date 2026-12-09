import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { CoreAdminContext, Form, ResourceContextProvider } from 'ra-core';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { SaveButton } from './form';
import { RadioButtonGroupInput } from './radio-button-group-input';

const choices = [
  { id: 1, name: 'Tech' },
  { id: 2, name: 'Lifestyle' },
  { id: 3, name: 'People', disabled: true },
];

function Wrapper({
  children,
  onSubmit = () => undefined,
}: {
  children: ReactNode;
  onSubmit?: (values: Record<string, unknown>) => void;
}) {
  return (
    <CoreAdminContext i18nProvider={i18nProvider}>
      <ResourceContextProvider value="posts">
        <Form record={{ id: 1, category: 1 }} onSubmit={onSubmit}>
          {children}
          <SaveButton alwaysEnable />
        </Form>
      </ResourceContextProvider>
    </CoreAdminContext>
  );
}

describe('<RadioButtonGroupInput />', () => {
  it('should render a labelled radio group with the current value checked', () => {
    render(
      <Wrapper>
        <RadioButtonGroupInput source="category" choices={choices} />
      </Wrapper>
    );
    expect(screen.getByRole('radiogroup', { name: 'Category' })).toBeTruthy();
    expect(
      screen.getByRole<HTMLInputElement>('radio', { name: 'Tech' }).checked
    ).toBe(true);
    expect(
      screen.getByRole<HTMLInputElement>('radio', { name: 'People' }).disabled
    ).toBe(true);
  });

  it('should submit the value of the chosen choice, with its type', async () => {
    const onSubmit = vi.fn();
    render(
      <Wrapper onSubmit={onSubmit}>
        <RadioButtonGroupInput source="category" choices={choices} />
      </Wrapper>
    );
    fireEvent.click(screen.getByRole('radio', { name: 'Lifestyle' }));
    await act(() => Promise.resolve());
    fireEvent.click(screen.getByRole('button', { name: /save/i }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ category: 2 }),
        expect.anything()
      )
    );
  });
});
