import { render, screen } from '@testing-library/react';
import { CoreAdminContext } from 'ra-core';
import { describe, expect, it } from 'vitest';
import { createI18nProvider } from '../../lib/i18nProvider';
import { defaultMessages } from '../../lib/messages';
import { RecordChanges } from './record-changes';

const i18nProvider = createI18nProvider({
  ...defaultMessages,
  'resources.posts.fields.title': 'Headline',
});

describe('<RecordChanges />', () => {
  it('lists each changed value with translated labels', () => {
    const { container } = render(
      <CoreAdminContext i18nProvider={i18nProvider}>
        <RecordChanges
          resource="posts"
          before={{
            id: 1,
            title: 'Old',
            published: false,
            links: [{ url: 'a' }],
            seo: { description: 'x' },
          }}
          after={{
            id: 1,
            title: 'New',
            published: true,
            links: [{ url: 'b' }],
            tags: [1, 2],
            seo: { description: 'y' },
          }}
        />
      </CoreAdminContext>
    );
    expect(
      [...container.querySelectorAll('dt')].map((dt) => dt.textContent)
    ).toEqual([
      'Headline',
      'Published',
      'Links#1Url',
      'Seo description',
      'Tags',
    ]);
    expect(
      [...container.querySelectorAll('dd')].map((dd) => dd.textContent)
    ).toEqual(['OldNew', 'NoYes', 'ab', 'xy', 'empty1, 2']);
  });

  it('says so when nothing differs', () => {
    render(
      <CoreAdminContext i18nProvider={i18nProvider}>
        <RecordChanges before={{ id: 1 }} after={{ id: 1 }} resource="posts" />
      </CoreAdminContext>
    );
    expect(screen.getByText('No differences.')).toBeTruthy();
  });
});
