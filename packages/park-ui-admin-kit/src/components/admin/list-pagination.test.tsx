import { render, screen } from '@testing-library/react';
import {
  CoreAdminContext,
  ListPaginationContext,
  type ListPaginationContextValue,
} from 'ra-core';
import { describe, expect, it } from 'vitest';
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
});
