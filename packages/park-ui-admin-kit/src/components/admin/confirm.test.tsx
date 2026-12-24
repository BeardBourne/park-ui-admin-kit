import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CoreAdminContext } from 'ra-core';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { Confirm } from './confirm';

/** A list whose rows are removed after a question: the button that asked is gone when the dialog has closed. */
function Rows() {
  const [rows, setRows] = useState(['first', 'second']);
  const [asked, setAsked] = useState<string>();
  return (
    <CoreAdminContext i18nProvider={i18nProvider}>
      {rows.map((row) => (
        <button key={row} type="button" id={row} onClick={() => setAsked(row)}>
          {row}
        </button>
      ))}
      <Confirm
        isOpen={asked !== undefined}
        title="Remove it?"
        content="It cannot be undone."
        onClose={() => setAsked(undefined)}
        onConfirm={() => {
          setRows(rows.filter((row) => row !== asked));
          setAsked(undefined);
        }}
        finalFocusEl={() =>
          document.getElementById('first') ?? document.getElementById('second')
        }
      />
    </CoreAdminContext>
  );
}

const ask = async () => {
  const first = screen.getByRole('button', { name: 'first' });
  first.focus();
  fireEvent.click(first);
  const dialog = await screen.findByRole('dialog', { name: 'Remove it?' });
  await waitFor(() =>
    expect(dialog.contains(document.activeElement)).toBe(true)
  );
};

describe('<Confirm />', () => {
  it('gives the focus back to the button that asked when it is cancelled', async () => {
    render(<Rows />);
    await ask();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(document.activeElement?.id).toBe('first'));
  });

  it('gives it to what finalFocusEl says when that button is gone', async () => {
    render(<Rows />);
    await ask();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    await waitFor(() => expect(document.activeElement?.id).toBe('second'));
    expect(screen.queryByRole('button', { name: 'first' })).toBeNull();
  });
});
