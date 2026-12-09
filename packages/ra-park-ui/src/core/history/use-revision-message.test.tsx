import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CoreAdminContext, EditBase, Form, useInput } from 'ra-core';
import fakeRestProvider from 'ra-data-fakerest';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { useRevisionMessage } from './use-revision-message';
import { withRecordHistory } from './with-record-history';

function PlainInput({ source }: { source: string }) {
  const { field } = useInput({ source });
  return (
    <label>
      {source}
      <input
        {...field}
        value={typeof field.value === 'string' ? field.value : ''}
      />
    </label>
  );
}

function MessageInput() {
  const { source } = useRevisionMessage();
  return <PlainInput source={source} />;
}

describe('useRevisionMessage', () => {
  it('moves the message out of the record into the revision', async () => {
    const base = fakeRestProvider({
      posts: [{ id: 1, title: 'Hello' }],
      revisions: [],
    });
    render(
      <CoreAdminContext dataProvider={withRecordHistory(base)}>
        <EditBase
          resource="posts"
          id={1}
          mutationMode="pessimistic"
          redirect={false}
        >
          <Form>
            <PlainInput source="title" />
            <MessageInput />
            <button type="submit">Save</button>
          </Form>
        </EditBase>
      </CoreAdminContext>
    );
    fireEvent.change(await screen.findByLabelText('title'), {
      target: { value: 'Hi' },
    });
    fireEvent.change(screen.getByLabelText('revisionMessage'), {
      target: { value: 'Friendlier' },
    });
    fireEvent.click(screen.getByText('Save'));

    const revisions = () =>
      base
        .getList('revisions', {
          pagination: { page: 1, perPage: 10 },
          sort: { field: 'id', order: 'ASC' },
          filter: {},
        })
        .then(({ data }) => z.array(z.unknown()).parse(data));
    await waitFor(async () => {
      expect(await revisions()).toMatchObject([
        { message: 'Friendlier', data: { id: 1, title: 'Hi' } },
      ]);
    });
    const { data: post } = await base.getOne<{ id: number }>('posts', {
      id: 1,
    });
    expect(post).toEqual({ id: 1, title: 'Hi' });
  });
});
