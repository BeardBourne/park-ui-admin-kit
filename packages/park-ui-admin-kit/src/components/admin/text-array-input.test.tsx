// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { css } from 'park-ui-admin-kit/css';
import {
  CoreAdminContext,
  Form,
  required,
  ResourceContextProvider,
} from 'ra-core';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { SaveButton } from './form';
import { TextArrayInput, type TextArrayInputProps } from './text-array-input';

function Wrapper({
  children,
  tags = ['react', 'typescript'],
}: {
  children: ReactNode;
  tags?: Array<string>;
}) {
  return (
    <CoreAdminContext i18nProvider={i18nProvider}>
      <ResourceContextProvider value="posts">
        <Form record={{ id: 1, tags }} onSubmit={() => undefined}>
          {children}
          <SaveButton alwaysEnable />
        </Form>
      </ResourceContextProvider>
    </CoreAdminContext>
  );
}

function Tags(props: Partial<TextArrayInputProps>) {
  return <TextArrayInput source="tags" {...props} />;
}

const input = () => screen.getByRole('textbox', { name: 'Tags' });

// Ark's input handles focus in a microtask
const focus = () =>
  act(async () => {
    input().focus();
    await Promise.resolve();
  });

const type = async (text: string) => {
  await focus();
  fireEvent.input(input(), { target: { value: text } });
  fireEvent.keyDown(input(), { key: 'Enter' });
};

describe('<TextArrayInput />', () => {
  it('should render existing values as tags', () => {
    render(<Tags />, { wrapper: Wrapper });
    expect(screen.getByText('react')).toBeTruthy();
    expect(screen.getByText('typescript')).toBeTruthy();
  });

  it('should keep the tags off the border when they take several lines', () => {
    render(<Tags />, { wrapper: Wrapper });
    const control = screen.getByText('react').closest('[data-part=control]');
    expect(control?.classList.contains(css({ py: '1' }))).toBe(true);
  });

  it('should add a value when pressing Enter', async () => {
    render(<Tags />, { wrapper: Wrapper });
    await type('vue');
    expect(await screen.findByText('vue')).toBeTruthy();
    expect(screen.getByText('react')).toBeTruthy();
    expect(screen.getByText('typescript')).toBeTruthy();
  });

  it('should not add empty values', async () => {
    render(<Tags />, { wrapper: Wrapper });
    await type('   ');
    expect(screen.getAllByRole('button', { name: 'Remove' })).toHaveLength(2);
  });

  it('should remove the last value when pressing Backspace twice on empty input', async () => {
    render(<Tags />, { wrapper: Wrapper });
    await focus();
    // Ark selects the last tag first, then deletes it
    fireEvent.keyDown(input(), { key: 'Backspace' });
    fireEvent.keyDown(input(), { key: 'Backspace' });
    await waitFor(() => expect(screen.queryByText('typescript')).toBeNull());
    expect(screen.getByText('react')).toBeTruthy();
  });

  it('should remove a specific value when clicking its remove button', async () => {
    render(<Tags />, { wrapper: Wrapper });
    const [first] = screen.getAllByRole('button', { name: 'Remove' });
    if (first !== undefined) {
      fireEvent.click(first);
    }
    await waitFor(() => expect(screen.queryByText('react')).toBeNull());
    expect(screen.getByText('typescript')).toBeTruthy();
  });

  it('should add value on blur', async () => {
    render(<Tags />, { wrapper: Wrapper });
    await focus();
    fireEvent.input(input(), { target: { value: 'svelte' } });
    // Focus moving out of the control adds the pending text
    act(() => screen.getByRole('button', { name: /save/i }).focus());
    expect(await screen.findByText('svelte')).toBeTruthy();
  });

  it('should show placeholder when no values exist', () => {
    render(
      <Wrapper tags={[]}>
        <Tags placeholder="Type an email and press Enter" />
      </Wrapper>
    );
    expect(
      screen.getByPlaceholderText('Type an email and press Enter')
    ).toBeTruthy();
  });

  it('should show helper text', () => {
    render(<Tags helperText="Press Enter to add a tag" />, {
      wrapper: Wrapper,
    });
    expect(screen.getByText('Press Enter to add a tag')).toBeTruthy();
  });

  it('should show validation error when required and empty', async () => {
    render(
      <Wrapper tags={[]}>
        <Tags validate={required()} />
      </Wrapper>
    );
    fireEvent.click(screen.getByRole('button', { name: /save/i }));
    expect(await screen.findByText('Required')).toBeTruthy();
  });

  it('should render as disabled', () => {
    render(<Tags disabled />, { wrapper: Wrapper });
    expect(input()).toHaveProperty('disabled', true);
  });

  it('should not remove values when pressing Backspace in readOnly mode', async () => {
    render(<Tags readOnly />, { wrapper: Wrapper });
    await focus();
    fireEvent.keyDown(input(), { key: 'Backspace' });
    fireEvent.keyDown(input(), { key: 'Backspace' });
    // Let a removal, if any, reach the DOM
    await act(() => Promise.resolve());
    expect(screen.getByText('react')).toBeTruthy();
    expect(screen.getByText('typescript')).toBeTruthy();
  });

  it('should apply format to display values', () => {
    render(
      <Wrapper tags={['REACT', 'TYPESCRIPT']}>
        <Tags
          format={(values: Array<string> | undefined) =>
            (values ?? []).map((value) => value.toLowerCase())
          }
        />
      </Wrapper>
    );
    expect(screen.getByText('react')).toBeTruthy();
    expect(screen.getByText('typescript')).toBeTruthy();
  });

  it('should apply parse when adding values', async () => {
    render(
      <Tags
        parse={(values: Array<string>) =>
          values.map((value) => value.trim().toLowerCase())
        }
      />,
      { wrapper: Wrapper }
    );
    await type('  VUE  ');
    expect(await screen.findByText('vue')).toBeTruthy();
  });

  it('should apply both format and parse', () => {
    render(
      <Tags
        format={(values: Array<string> | undefined) =>
          (values ?? []).map((value) => value.toUpperCase())
        }
        parse={(values: Array<string>) =>
          values.map((value) => value.trim().toLowerCase())
        }
      />,
      { wrapper: Wrapper }
    );
    // Stored as lowercase, displayed as uppercase via format
    expect(screen.getByText('REACT')).toBeTruthy();
    expect(screen.getByText('TYPESCRIPT')).toBeTruthy();
  });
});
