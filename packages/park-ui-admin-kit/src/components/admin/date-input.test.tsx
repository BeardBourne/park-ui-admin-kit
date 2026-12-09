// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import {
  CoreAdminContext,
  Form,
  type FormProps,
  required,
  ResourceContextProvider,
} from 'ra-core';
import type { ReactNode } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { describe, expect, it } from 'vitest';
import { i18nProvider } from '../../lib/i18nProvider';
import { DateInput } from './date-input';

function Wrapper({
  children,
  formProps,
}: {
  children: ReactNode;
  formProps?: Partial<FormProps>;
}) {
  return (
    <CoreAdminContext i18nProvider={i18nProvider}>
      <ResourceContextProvider value="posts">
        <Form {...formProps}>{children}</Form>
      </ResourceContextProvider>
    </CoreAdminContext>
  );
}

function DateHelper({ value }: { value: string | Date }) {
  const { resetField, setValue } = useFormContext();
  const currentValue: unknown = useWatch({ name: 'publishedAt' });
  return (
    <>
      <p data-testid="value">{String(currentValue)}</p>
      <button
        type="button"
        onClick={() => setValue('publishedAt', value, { shouldDirty: true })}
      >
        Change value
      </button>
      <button type="button" onClick={() => resetField('publishedAt')}>
        Reset
      </button>
    </>
  );
}

const input = () => screen.getByLabelText<HTMLInputElement>(/^Published at/);

describe('<DateInput />', () => {
  it('should render a date input', () => {
    render(
      <Wrapper>
        <DateInput source="publishedAt" />
      </Wrapper>
    );
    expect(input().getAttribute('type')).toBe('date');
  });

  it.each([
    ['a date string', '2021-09-11'],
    ['a date time string', '2021-09-11T06:51:17.772Z'],
    ['a date object', new Date('2021-09-11')],
  ])('should accept %s as value', (_, publishedAt) => {
    render(
      <Wrapper formProps={{ defaultValues: { publishedAt } }}>
        <DateInput source="publishedAt" />
      </Wrapper>
    );
    expect(input().value).toBe('2021-09-11');
  });

  it('should accept a parse function', async () => {
    render(
      <Wrapper formProps={{ defaultValues: { publishedAt: '2021-09-11' } }}>
        <DateInput
          source="publishedAt"
          parse={(value: string) => new Date(value)}
        />
        <DateHelper value="2021-10-20" />
      </Wrapper>
    );
    fireEvent.change(input(), { target: { value: '2021-10-01' } });
    await waitFor(() =>
      expect(screen.getByTestId('value').textContent).toBe(
        new Date('2021-10-01').toString()
      )
    );
  });

  it('should show a Date value when given a parse function', () => {
    render(
      <Wrapper
        formProps={{ defaultValues: { publishedAt: new Date('2021-09-11') } }}
      >
        <DateInput
          source="publishedAt"
          parse={(value: string) => new Date(value)}
        />
      </Wrapper>
    );
    expect(input().value).toBe('2021-09-11');
  });

  it('should accept custom className', () => {
    render(
      <Wrapper>
        <DateInput source="publishedAt" inputClassName="custom-input" />
      </Wrapper>
    );
    expect(input().classList.contains('custom-input')).toBe(true);
  });

  it('should not render label when label is false', () => {
    render(
      <Wrapper>
        <DateInput source="publishedAt" label={false} />
      </Wrapper>
    );
    expect(screen.queryByText('Published at')).toBeNull();
  });

  it('should render as disabled', () => {
    render(
      <Wrapper>
        <DateInput source="publishedAt" disabled />
      </Wrapper>
    );
    expect(input().disabled).toBe(true);
  });

  it('should render as readOnly', () => {
    render(
      <Wrapper>
        <DateInput source="publishedAt" readOnly />
      </Wrapper>
    );
    expect(input().hasAttribute('readonly')).toBe(true);
  });

  it('should change its value when the form value has changed', async () => {
    render(
      <Wrapper formProps={{ defaultValues: { publishedAt: '2021-09-11' } }}>
        <DateInput source="publishedAt" />
        <DateHelper value="2021-10-20" />
      </Wrapper>
    );
    expect(input().value).toBe('2021-09-11');

    fireEvent.click(screen.getByText('Change value'));

    await waitFor(() => expect(input().value).toBe('2021-10-20'));
  });

  it('should change its value when the form value has changed with a custom parse', async () => {
    render(
      <Wrapper
        formProps={{ defaultValues: { publishedAt: new Date('2021-09-11') } }}
      >
        <DateInput
          source="publishedAt"
          parse={(value: string) => new Date(value)}
        />
        <DateHelper value={new Date('2021-10-20')} />
      </Wrapper>
    );
    expect(screen.getByTestId('value').textContent).toMatch(/Sat Sep 11 2021/);

    fireEvent.click(screen.getByText('Change value'));

    await waitFor(() =>
      expect(screen.getByTestId('value').textContent).toMatch(/Wed Oct 20 2021/)
    );
    expect(input().value).toBe('2021-10-20');
  });

  it('should reset value when reset button is clicked', async () => {
    render(
      <Wrapper formProps={{ defaultValues: { publishedAt: '2021-09-11' } }}>
        <DateInput source="publishedAt" />
        <DateHelper value="2021-10-20" />
      </Wrapper>
    );
    fireEvent.click(screen.getByText('Change value'));
    await waitFor(() => expect(input().value).toBe('2021-10-20'));

    fireEvent.click(screen.getByText('Reset'));

    await waitFor(() => expect(input().value).toBe('2021-09-11'));
  });

  // Run in Europe/Paris (vitest.config.ts), as sak's spec does
  describe('TimeZones', () => {
    it.each([
      ['2021-09-11T20:46:20.000+02:00', '2021-09-11'],
      ['2021-09-11 20:46:20.000+02:00', '2021-09-11'],
      ['2021-09-10T20:46:20.000-04:00', '2021-09-11'],
      ['2021-09-10 20:46:20.000-04:00', '2021-09-11'],
      ['2021-09-11T20:46:20.000Z', '2021-09-11'],
      ['2021-09-11 20:46:20.000Z', '2021-09-11'],
    ])(
      'should accept a value with timezone %s',
      (publishedAt, expectedValue) => {
        render(
          <Wrapper formProps={{ defaultValues: { publishedAt } }}>
            <DateInput source="publishedAt" />
          </Wrapper>
        );
        expect(input().value).toBe(expectedValue);
      }
    );
  });

  describe('error message', () => {
    it('should not be displayed if field is pristine', () => {
      render(
        <Wrapper>
          <DateInput source="publishedAt" validate={required()} />
        </Wrapper>
      );
      expect(screen.queryByText('Required')).toBeNull();
    });

    it('should be displayed if field has been touched and is invalid', async () => {
      render(
        <Wrapper formProps={{ mode: 'onBlur' }}>
          <DateInput source="publishedAt" validate={required()} />
        </Wrapper>
      );
      act(() => input().focus());
      act(() => input().blur());
      expect(await screen.findByText('Required')).toBeTruthy();
    });
  });
});
