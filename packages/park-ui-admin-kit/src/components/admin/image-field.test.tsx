// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { render, screen } from '@testing-library/react';
import {
  CoreAdminContext,
  type RaRecord,
  RecordContextProvider,
} from 'ra-core';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { ImageField } from './image-field';

function Wrapper({
  children,
  record = {
    id: 1,
    avatarUrl: 'https://example.com/avatar.jpeg',
    name: 'John Doe',
  },
}: {
  children: ReactNode;
  record?: RaRecord;
}) {
  return (
    <CoreAdminContext>
      <RecordContextProvider value={record}>{children}</RecordContextProvider>
    </CoreAdminContext>
  );
}

describe('<ImageField />', () => {
  it('should render an image', () => {
    render(
      <Wrapper>
        <ImageField source="avatarUrl" title="name" />
      </Wrapper>
    );
    const img = screen.getByRole('img');
    expect(img.getAttribute('src')).toBe('https://example.com/avatar.jpeg');
    expect(img.getAttribute('alt')).toBe('John Doe');
  });

  it('should use the title prop as the image title and alt attributes when title is a string', () => {
    render(
      <Wrapper>
        <ImageField source="avatarUrl" title="User Avatar" />
      </Wrapper>
    );
    const img = screen.getByRole('img');
    expect(img.getAttribute('title')).toBe('User Avatar');
    expect(img.getAttribute('alt')).toBe('User Avatar');
  });

  it('should render the empty prop when the value is null', () => {
    render(
      <Wrapper record={{ id: 1 }}>
        <ImageField
          source="avatarUrl"
          empty={<div aria-label="no avatar">👤</div>}
        />
      </Wrapper>
    );
    expect(screen.getByLabelText('no avatar')).toBeTruthy();
  });

  it('should render multiple images when the value is an array', () => {
    render(
      <Wrapper
        record={{
          id: 1,
          attachments: [
            { url: 'https://example.com/1.jpeg', title: 'One' },
            { url: 'https://example.com/2.jpeg', title: 'Two' },
            { url: 'https://example.com/3.jpeg', title: 'Three' },
          ],
        }}
      >
        <ImageField source="attachments" src="url" title="title" />
      </Wrapper>
    );
    const imgs = screen.getAllByRole('img');
    expect(imgs).toHaveLength(3);
    expect(imgs.map((img) => img.getAttribute('alt'))).toEqual([
      'One',
      'Two',
      'Three',
    ]);
  });
});
