import { act, renderHook } from '@testing-library/react';
import {
  type RaRecord,
  RecordContextProvider,
  SaveContextProvider,
} from 'ra-core';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { useConfirmSave } from './use-confirm-save';

const setup = (answer?: unknown, record?: Partial<RaRecord>) => {
  const save = vi.fn(() => Promise.resolve(answer));
  const wrapper = ({ children }: { children: ReactNode }) => (
    <RecordContextProvider value={record}>
      <SaveContextProvider value={{ save, saving: false }}>
        {children}
      </SaveContextProvider>
    </RecordContextProvider>
  );
  const { result } = renderHook(() => useConfirmSave(), { wrapper });
  return { result, save };
};

describe('useConfirmSave', () => {
  it('keeps the submitted values until confirmed, then saves them', async () => {
    const { result, save } = setup();
    act(() => result.current.request({ title: 'Hello' }));
    expect(result.current.pending).toEqual({ title: 'Hello' });
    expect(save).not.toHaveBeenCalled();

    await act(() => result.current.confirm());
    expect(save).toHaveBeenCalledWith({ title: 'Hello' });
    expect(result.current.pending).toBeUndefined();
  });

  it('drops the values when cancelled', () => {
    const { result, save } = setup();
    act(() => result.current.request({ title: 'Hello' }));
    act(() => result.current.cancel());
    expect(result.current.pending).toBeUndefined();
    expect(save).not.toHaveBeenCalled();
  });

  it("answers the save's field errors", async () => {
    const { result } = setup({ title: 'Taken' });
    act(() => result.current.request({ title: 'Hello' }));
    let errors: unknown;
    await act(async () => {
      errors = await result.current.confirm();
    });
    expect(errors).toEqual({ title: 'Taken' });
  });

  it("on edit, reports only the form's fields that differ from the record", () => {
    const { result } = setup(undefined, {
      id: 1,
      title: 'Hello',
      memo: 'Kept',
      updatedAt: '2026-12-01',
    });
    // `updatedAt` is not one of the form's fields.
    act(() => result.current.request({ id: 1, title: 'Hi', memo: 'Kept' }));
    expect(result.current.changes).toEqual([
      { path: ['title'], kind: 'changed', before: 'Hello', after: 'Hi' },
    ]);
  });

  it.each([
    ['without a record', undefined],
    ['for a clone', { title: 'Hello' }],
  ])('on create (%s), reports every value', (_, record) => {
    const { result } = setup(undefined, record);
    act(() => result.current.request({ title: 'Hello', tags: ['a'] }));
    expect(result.current.changes).toEqual([
      { path: ['title'], kind: 'added', before: undefined, after: 'Hello' },
      { path: ['tags'], kind: 'added', before: undefined, after: ['a'] },
    ]);
  });

  it('reports no changes while nothing waits', () => {
    const { result } = setup();
    expect(result.current.changes).toBeUndefined();
  });
});
