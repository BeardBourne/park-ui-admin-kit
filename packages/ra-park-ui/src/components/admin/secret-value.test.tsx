import { fireEvent, render, screen } from '@testing-library/react';
import { CoreAdminContext } from 'ra-core';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { SecretValue } from './secret-value';

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <CoreAdminContext i18nProvider={i18nProvider}>{children}</CoreAdminContext>
  );
}

describe('<SecretValue />', () => {
  it('shows the value, and hides it with the toggle', () => {
    render(<SecretValue value="s3cret" />, { wrapper: Wrapper });
    expect(screen.getByText('s3cret')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(screen.queryByText('s3cret')).toBeNull();
    expect(screen.getByText('••••••')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(screen.getByText('s3cret')).toBeDefined();
  });

  it('starts hidden with initiallyVisible false', () => {
    render(<SecretValue value="s3cret" initiallyVisible={false} />, {
      wrapper: Wrapper,
    });
    expect(screen.queryByText('s3cret')).toBeNull();
    expect(screen.getByRole('button', { name: 'Show password' })).toBeDefined();
  });
});
