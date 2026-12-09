import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as Checkbox from './checkbox';

describe('<Checkbox.Indicator />', () => {
  it('should keep the indicator icon out of the checkbox name', () => {
    render(
      <Checkbox.Root defaultChecked>
        <Checkbox.HiddenInput aria-label="Select all" />
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
      </Checkbox.Root>
    );
    const indicator = screen
      .getByRole('checkbox', { name: 'Select all' })
      .closest('label')
      ?.querySelector('svg');
    expect(indicator?.getAttribute('aria-hidden')).toBe('true');
    expect(indicator?.querySelector('title')).toBeNull();
  });
});
