// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { render, screen } from '@testing-library/react';
import { RecordContextProvider, useListContext } from 'ra-core';
import { describe, expect, it } from 'vitest';
import { ArrayField } from './array-field';

const TEST_RECORD = {
  id: 'record-1',
  values: [{ id: 'value-1' }, { id: 'value-2' }, { id: 'value-3' }],
};

function TestConsumer() {
  const { data = [] } = useListContext<(typeof TEST_RECORD.values)[number]>();
  return (
    <ul>
      {data.map((value) => (
        <li key={value.id} aria-label={value.id}>
          {value.id}
        </li>
      ))}
    </ul>
  );
}

describe('ArrayField', () => {
  it('should pass the value to the list context', () => {
    render(
      <RecordContextProvider value={TEST_RECORD}>
        <ArrayField source="values">
          <TestConsumer />
        </ArrayField>
      </RecordContextProvider>
    );

    expect(screen.getByRole('list')).toBeTruthy();
    TEST_RECORD.values.forEach((value) =>
      expect(screen.getByRole('listitem', { name: value.id }).textContent).toBe(
        value.id
      )
    );
  });

  it('should pass empty list to the list context when no data is provided', () => {
    render(
      <RecordContextProvider value={{ id: 'empty-record', values: [] }}>
        <ArrayField source="values">
          <TestConsumer />
        </ArrayField>
      </RecordContextProvider>
    );

    expect(screen.getByRole('list')).toBeTruthy();
    expect(screen.queryByRole('listitem')).toBeNull();
  });

  it('should pass an empty list to the list context when source does not exist', () => {
    render(
      <RecordContextProvider value={{ id: 'empty-record' }}>
        <ArrayField source="values">
          <TestConsumer />
        </ArrayField>
      </RecordContextProvider>
    );

    expect(screen.getByRole('list')).toBeTruthy();
    expect(screen.queryByRole('listitem')).toBeNull();
  });
});
