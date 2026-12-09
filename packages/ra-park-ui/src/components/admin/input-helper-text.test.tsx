// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { render, screen } from '@testing-library/react';
import { CoreAdminContext, Form } from 'ra-core';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { FormField } from './form';
import { InputHelperText } from './input-helper-text';

function TestWrapper({ children }: { children: ReactNode }) {
  return (
    <CoreAdminContext>
      <Form>
        <FormField id="test-field" name="test-field">
          {children}
        </FormField>
      </Form>
    </CoreAdminContext>
  );
}

describe('InputHelperText', () => {
  it('should render helper text when provided', () => {
    render(<InputHelperText helperText="helper text" />, {
      wrapper: TestWrapper,
    });

    expect(screen.getByText('helper text')).toBeTruthy();
  });

  it('should not render anything when helperText is not provided', () => {
    render(<InputHelperText />, { wrapper: TestWrapper });

    expect(screen.getByRole('group').childElementCount).toBe(0);
    expect(screen.getByRole('group').textContent).toBe('');
  });
});
