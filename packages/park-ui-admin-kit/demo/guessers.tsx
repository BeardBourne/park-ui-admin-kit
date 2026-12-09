import { Resource } from 'ra-core';
import { EditGuesser, ListGuesser, ShowGuesser } from '../src';

// Guessed views on a `products` resource; authors and tags come from the fields demo. The guessed code is logged to
// the console.
export const guessersData = {
  products: [
    {
      id: 1,
      name: 'Analytical Engine kit',
      price: 129.5,
      in_stock: true,
      released_at: '2026-03-14',
      author_id: 1,
      tag_ids: [1, 2],
      variants: [{ sku: 'AE-S' }, { sku: 'AE-L' }],
    },
    {
      id: 2,
      name: 'Turing machine tape',
      price: 12,
      in_stock: false,
      released_at: '2026-06-23',
      author_id: 2,
      tag_ids: [3],
      variants: [{ sku: 'TM-1' }],
    },
  ],
};

export const guessersResource = (
  <Resource
    name="products"
    list={ListGuesser}
    edit={EditGuesser}
    show={ShowGuesser}
    recordRepresentation="name"
  />
);
