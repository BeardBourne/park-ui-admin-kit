// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  ArrayInputContext,
  CoreAdminContext,
  Form,
  ResourceContextProvider,
} from 'ra-core';
import { type ReactNode, useContext, useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { ArrayInput } from './array-input';
import { SimpleFormIterator } from './simple-form-iterator';
import { TextInput } from './text-input';

function TestChild({ source }: { source: string }) {
  const arrayContext = useContext(ArrayInputContext);
  return (
    <div data-testid="test-child">
      <span data-testid="source">{source}</span>
      <span data-testid="has-context">
        {arrayContext === undefined ? 'false' : 'true'}
      </span>
      <button
        type="button"
        onClick={() => arrayContext?.append({ value: 'new item' })}
        data-testid="add-button"
      >
        Add Item
      </button>
      <div data-testid="field-count">{arrayContext?.fields.length ?? 0}</div>
    </div>
  );
}

function Wrapper({
  children,
  record = {},
}: {
  children: ReactNode;
  record?: Record<string, unknown>;
}) {
  return (
    <CoreAdminContext i18nProvider={i18nProvider}>
      <ResourceContextProvider value="test">
        <Form record={{ id: 1, ...record }}>{children}</Form>
      </ResourceContextProvider>
    </CoreAdminContext>
  );
}

function SetErrorLater({ message }: { message: string }) {
  const { setError } = useFormContext();
  useEffect(() => {
    const timer = setTimeout(() => setError('items', { message }), 10);
    return () => clearTimeout(timer);
  }, [message, setError]);
  return null;
}

const isEmpty = (value: Array<unknown> | undefined) =>
  value === undefined || value.length === 0;

const requiredValidator = (value: Array<unknown> | undefined) =>
  isEmpty(value) ? 'This field is required' : undefined;

const asyncValidator = async (value: Array<unknown> | undefined) => {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 10);
  });
  return isEmpty(value) ? 'Async validation error' : undefined;
};

describe('ArrayInput', () => {
  it('should render with basic props', () => {
    render(
      <Wrapper>
        <ArrayInput source="items" label="Items">
          <TestChild source="name" />
        </ArrayInput>
      </Wrapper>
    );
    expect(screen.getByText('Items')).toBeTruthy();
    expect(screen.getByTestId('test-child')).toBeTruthy();
  });

  it('should label its group', () => {
    render(
      <Wrapper>
        <ArrayInput source="items" label="Items">
          <TestChild source="name" />
        </ArrayInput>
      </Wrapper>
    );
    expect(screen.getByRole('group', { name: 'Items' })).toBeTruthy();
  });

  it('should provide ArrayInputContext to children', () => {
    render(
      <Wrapper>
        <ArrayInput source="items">
          <TestChild source="name" />
        </ArrayInput>
      </Wrapper>
    );
    expect(screen.getByTestId('has-context').textContent).toBe('true');
  });

  it('should handle default values', () => {
    render(
      <Wrapper record={{ items: [{ name: 'item1' }, { name: 'item2' }] }}>
        <ArrayInput source="items">
          <TestChild source="name" />
        </ArrayInput>
      </Wrapper>
    );
    expect(screen.getByTestId('field-count').textContent).toBe('2');
  });

  it('should display loading skeleton when isPending is true', () => {
    render(
      <Wrapper>
        <ArrayInput source="items" isPending>
          <TestChild source="name" />
        </ArrayInput>
      </Wrapper>
    );
    expect(screen.queryByTestId('test-child')).toBeNull();
  });

  it('should apply custom className', () => {
    const { container } = render(
      <Wrapper>
        <ArrayInput source="items" className="custom-class">
          <TestChild source="name" />
        </ArrayInput>
      </Wrapper>
    );
    expect(
      container.querySelector('.ra-input')?.classList.contains('custom-class')
    ).toBe(true);
  });

  it('should show helper text when provided', () => {
    render(
      <Wrapper>
        <ArrayInput source="items" helperText="This is helper text">
          <TestChild source="name" />
        </ArrayInput>
      </Wrapper>
    );
    expect(screen.getByText('This is helper text')).toBeTruthy();
  });

  it('should support array of validators', () => {
    const validator1 = vi.fn().mockReturnValue(undefined);
    const validator2 = vi.fn().mockReturnValue(undefined);
    render(
      <Wrapper>
        <ArrayInput source="items" validate={[validator1, validator2]}>
          <TestChild source="name" />
        </ArrayInput>
      </Wrapper>
    );
    expect(screen.getByTestId('test-child')).toBeTruthy();
  });

  it('should handle empty defaultValue', () => {
    render(
      <Wrapper>
        <ArrayInput source="items" defaultValue={[]}>
          <TestChild source="name" />
        </ArrayInput>
      </Wrapper>
    );
    expect(screen.getByTestId('field-count').textContent).toBe('0');
  });

  it('should allow adding items through context', async () => {
    render(
      <Wrapper record={{ items: [] }}>
        <ArrayInput source="items">
          <TestChild source="name" />
        </ArrayInput>
      </Wrapper>
    );
    expect(screen.getByTestId('field-count').textContent).toBe('0');

    fireEvent.click(screen.getByTestId('add-button'));

    await waitFor(() =>
      expect(screen.getByTestId('field-count').textContent).toBe('1')
    );
  });

  it('should not show helper text when helperText is false', () => {
    const { container } = render(
      <Wrapper>
        <ArrayInput source="items" helperText={false}>
          <TestChild source="name" />
        </ArrayInput>
      </Wrapper>
    );
    expect(
      container.querySelector('[data-slot="form-description"]')
    ).toBeNull();
    expect(container.querySelector('[data-slot="form-message"]')).toBeNull();
  });

  it('should show validation error when present', async () => {
    render(
      <Wrapper record={{ items: [] }}>
        <ArrayInput source="items">
          <TestChild source="name" />
        </ArrayInput>
        <SetErrorLater message="This field is required" />
      </Wrapper>
    );
    expect(await screen.findByText('This field is required')).toBeTruthy();
  });

  it('should register and unregister field with form groups', () => {
    const { unmount } = render(
      <Wrapper>
        <ArrayInput source="items">
          <TestChild source="name" />
        </ArrayInput>
      </Wrapper>
    );
    expect(screen.getByTestId('test-child')).toBeTruthy();

    unmount();

    expect(screen.queryByTestId('test-child')).toBeNull();
  });

  it('should handle required validation', () => {
    render(
      <Wrapper>
        <ArrayInput source="items" validate={requiredValidator}>
          <TestChild source="name" />
        </ArrayInput>
      </Wrapper>
    );
    expect(screen.getByTestId('test-child')).toBeTruthy();
  });

  it('should handle async validation', () => {
    render(
      <Wrapper>
        <ArrayInput source="items" validate={asyncValidator}>
          <TestChild source="name" />
        </ArrayInput>
      </Wrapper>
    );
    expect(screen.getByTestId('test-child')).toBeTruthy();
  });

  it('should provide correct source context to children', () => {
    render(
      <Wrapper>
        <ArrayInput source="orders">
          <TestChild source="date" />
        </ArrayInput>
      </Wrapper>
    );
    expect(screen.getByTestId('source').textContent).toBe('date');
  });

  it('should handle nested sources correctly', () => {
    render(
      <Wrapper>
        <ArrayInput source="user.orders">
          <TestChild source="date" />
        </ArrayInput>
      </Wrapper>
    );
    expect(screen.getByTestId('test-child')).toBeTruthy();
  });

  it('should work with resource context', () => {
    render(
      <Wrapper>
        <ArrayInput source="comments" resource="comments">
          <TestChild source="content" />
        </ArrayInput>
      </Wrapper>
    );
    expect(screen.getByTestId('test-child')).toBeTruthy();
  });
});

const names = () =>
  screen
    .getAllByRole<HTMLInputElement>('textbox', { name: 'Name' })
    .map((input) => input.value);

describe('SimpleFormIterator', () => {
  const record = { items: [{ name: 'first' }, { name: 'second' }] };

  it('should render one sub-form per item', () => {
    render(
      <Wrapper record={record}>
        <ArrayInput source="items">
          <SimpleFormIterator>
            <TextInput source="name" />
          </SimpleFormIterator>
        </ArrayInput>
      </Wrapper>
    );
    expect(names()).toEqual(['first', 'second']);
  });

  it('should add an item', async () => {
    render(
      <Wrapper record={record}>
        <ArrayInput source="items">
          <SimpleFormIterator>
            <TextInput source="name" />
          </SimpleFormIterator>
        </ArrayInput>
      </Wrapper>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    await waitFor(() => expect(names()).toEqual(['first', 'second', '']));
  });

  it('should remove an item', async () => {
    render(
      <Wrapper record={record}>
        <ArrayInput source="items">
          <SimpleFormIterator>
            <TextInput source="name" />
          </SimpleFormIterator>
        </ArrayInput>
      </Wrapper>
    );
    const [removeFirst] = screen.getAllByRole('button', { name: 'Remove' });
    if (removeFirst !== undefined) {
      fireEvent.click(removeFirst);
    }
    await waitFor(() => expect(names()).toEqual(['second']));
  });

  it('should reorder items', async () => {
    render(
      <Wrapper record={record}>
        <ArrayInput source="items">
          <SimpleFormIterator>
            <TextInput source="name" />
          </SimpleFormIterator>
        </ArrayInput>
      </Wrapper>
    );
    const [moveFirstDown] = screen.getAllByRole('button', {
      name: 'Move down',
    });
    if (moveFirstDown !== undefined) {
      fireEvent.click(moveFirstDown);
    }
    await waitFor(() => expect(names()).toEqual(['second', 'first']));
    expect(
      screen
        .getAllByRole<HTMLButtonElement>('button', { name: 'Move up' })
        .map((button) => button.disabled)
    ).toEqual([true, false]);
  });

  it('should clear all items after confirmation', async () => {
    render(
      <Wrapper record={record}>
        <ArrayInput source="items">
          <SimpleFormIterator>
            <TextInput source="name" />
          </SimpleFormIterator>
        </ArrayInput>
      </Wrapper>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Clear the list' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Confirm' }));
    await waitFor(() =>
      expect(screen.queryAllByRole('textbox', { name: 'Name' })).toHaveLength(0)
    );
  });

  it('should hide the buttons when disabled', () => {
    render(
      <Wrapper record={record}>
        <ArrayInput source="items">
          <SimpleFormIterator disabled>
            <TextInput source="name" />
          </SimpleFormIterator>
        </ArrayInput>
      </Wrapper>
    );
    expect(screen.queryByRole('button', { name: 'Add' })).toBeNull();
    expect(screen.queryAllByRole('button', { name: 'Remove' })).toHaveLength(0);
  });
});
