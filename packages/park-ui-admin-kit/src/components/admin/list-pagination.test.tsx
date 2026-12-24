import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  CoreAdminContext,
  ListPaginationContext,
  type ListPaginationContextValue,
} from 'ra-core';
import { describe, expect, it, vi } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { ListPagination } from './list-pagination';

const renderPagination = (value: Partial<ListPaginationContextValue>) =>
  render(
    <CoreAdminContext i18nProvider={i18nProvider}>
      <ListPaginationContext.Provider
        value={{
          hasNextPage: false,
          hasPreviousPage: false,
          isLoading: false,
          isPending: false,
          page: 1,
          perPage: 10,
          resource: 'posts',
          setPage: () => undefined,
          setPerPage: () => undefined,
          total: 3,
          ...value,
        }}
      >
        <ListPagination />
      </ListPaginationContext.Provider>
    </CoreAdminContext>
  );

const next = () => screen.queryByRole('button', { name: 'Next' });

describe('<ListPagination />', () => {
  it('says which rows are shown, without a pager when they are all', () => {
    renderPagination({ total: 10 });
    expect(screen.getByText('1-10 of 10')).toBeDefined();
    expect(next()).toBeNull();
  });

  it('has a pager when there are more rows', () => {
    renderPagination({ total: 11, hasNextPage: true });
    expect(next()).not.toBeNull();
  });

  it('has a pager when the total is not known and more rows follow, or came before', () => {
    const { unmount } = renderPagination({ total: -1, hasNextPage: true });
    expect(next()).not.toBeNull();
    unmount();
    renderPagination({ total: -1, page: 2, hasPreviousPage: true });
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDefined();
  });

  it('keeps the focus on the button that led to the last page, which then does nothing', async () => {
    const setPage = vi.fn();
    renderPagination({ total: 20, page: 2, setPage });
    // Ark's pager takes one press in a tick, from the one after it was drawn.
    const tick = () => new Promise((resolve) => setTimeout(resolve));
    await tick();
    const button = next();
    button?.focus();
    expect(document.activeElement).toBe(button);
    expect(button?.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(button!);
    await tick();
    expect(setPage).not.toHaveBeenCalled();
    const previous = screen.getByRole('button', { name: 'Previous' });
    expect(previous.getAttribute('aria-disabled')).toBeNull();
    fireEvent.click(previous);
    await waitFor(() => expect(setPage).toHaveBeenCalled());
    expect(setPage.mock.calls).toEqual([[1]]);
  });
});
