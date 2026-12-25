import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  CoreAdminContext,
  ListContext,
  type ListControllerResult,
  ListPaginationContext,
  type ListPaginationContextValue,
} from 'ra-core';
import { css } from 'park-ui-admin-kit/css';
import { describe, expect, it, vi } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { ListPagination } from './list-pagination';

const renderPagination = (
  value: Partial<ListPaginationContextValue>,
  rows?: number
) =>
  render(
    <CoreAdminContext i18nProvider={i18nProvider}>
      <ListContext.Provider
        value={
          rows === undefined
            ? null
            : ({ data: Array.from({ length: rows }) } as ListControllerResult)
        }
      >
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
      </ListContext.Provider>
    </CoreAdminContext>
  );

const next = () => screen.queryByRole('button', { name: 'Next' });

describe('<ListPagination />', () => {
  it('says which rows are shown, without a pager when they are all', () => {
    renderPagination({ total: 10 });
    expect(screen.getByText('1-10 of 10')).toBeDefined();
    expect(next()).toBeNull();
  });

  it.each([
    ['is loading', { isLoading: true, isPending: true }],
    ['could not be loaded', {}],
  ])('says nothing of the rows while the list %s', (_, state) => {
    const { container } = renderPagination({
      hasNextPage: undefined,
      hasPreviousPage: undefined,
      total: undefined,
      ...state,
    });
    expect(container.textContent).not.toMatch(/%|\d-/);
    expect(next()).toBeNull();
  });

  it('says nothing of the rows when there are none', () => {
    const { container } = renderPagination({ total: 0 }, 0);
    expect(container.textContent).not.toMatch(/\d-/);
  });

  it.each([undefined, -1])(
    'says which rows are shown when the total is not known (%s)',
    (total) => {
      const { unmount } = renderPagination({ total, hasNextPage: true }, 10);
      expect(screen.getByText('1-10 of more than 10')).toBeDefined();
      unmount();
      // The last page tells how many there are.
      renderPagination({ total, page: 3, hasPreviousPage: true }, 4);
      expect(screen.getByText('21-24 of 24')).toBeDefined();
    }
  );

  it('puts the pages on a line of their own where they do not fit beside the rest', () => {
    const { container } = renderPagination({ total: 200, hasNextPage: true });
    const pager = container.querySelector('[data-scope=pagination]')!;
    expect(pager.parentElement?.classList).toContain(css({ flexWrap: 'wrap' }));
  });

  it('has an ellipsis between the pages that does not look like a button', () => {
    const { container } = renderPagination({ total: 200, hasNextPage: true });
    const ellipsis = container.querySelector('[data-part=ellipsis]')!;
    const page = screen.getByRole('button', { name: 'Go to page 2' });
    expect(ellipsis.className.split(' ')).toEqual(
      expect.arrayContaining(
        page.className.split(' ').filter((name) => name.startsWith('button'))
      )
    );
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
