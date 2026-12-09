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
import { DateTimeInput } from './date-time-input';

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

// The input shows local time, so expectations are computed in the test's timezone
const pad = (value: number) => value.toString().padStart(2, '0');

const local = (iso: string) => {
  const date = new Date(iso);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

describe('<DateTimeInput />', () => {
  it('should render a datetime input', () => {
    render(
      <Wrapper>
        <DateTimeInput source="publishedAt" />
      </Wrapper>
    );
    expect(input().getAttribute('type')).toBe('datetime-local');
  });

  it.each([
    ['a date time string', '2021-09-11T20:46:20.000Z'],
    ['a date object', new Date('2021-09-11T20:46:20.000Z')],
  ])('should accept %s as value', (_, publishedAt) => {
    render(
      <Wrapper formProps={{ defaultValues: { publishedAt } }}>
        <DateTimeInput source="publishedAt" />
      </Wrapper>
    );
    expect(input().value).toBe(local('2021-09-11T20:46:20.000Z'));
  });

  it('should accept a date time string as defaultValue', () => {
    render(
      <Wrapper>
        <DateTimeInput
          source="publishedAt"
          defaultValue="2021-09-11T06:51:17.772Z"
        />
      </Wrapper>
    );
    // In Europe/Paris (vitest.config.ts)
    expect(input().value).toBe('2021-09-11T08:51');
  });

  it('should show a Date value when given a parse function', () => {
    render(
      <Wrapper
        formProps={{
          defaultValues: { publishedAt: new Date('2021-09-11T06:51:17.772Z') },
        }}
      >
        <DateTimeInput
          source="publishedAt"
          parse={(value: string) => new Date(value)}
        />
      </Wrapper>
    );
    expect(input().value).toBe('2021-09-11T08:51');
  });

  it('should store an ISO string by default', async () => {
    render(
      <Wrapper>
        <DateTimeInput source="publishedAt" />
        <DateHelper value="" />
      </Wrapper>
    );
    fireEvent.change(input(), { target: { value: '2021-10-20T10:30' } });
    await waitFor(() =>
      expect(screen.getByTestId('value').textContent).toBe(
        new Date('2021-10-20T10:30').toISOString()
      )
    );
  });

  it('should accept a parse function', async () => {
    render(
      <Wrapper>
        <DateTimeInput source="publishedAt" parse={(value) => `[${value}]`} />
        <DateHelper value="" />
      </Wrapper>
    );
    fireEvent.change(input(), { target: { value: '2021-10-20T10:30' } });
    await waitFor(() =>
      expect(screen.getByTestId('value').textContent).toBe('[2021-10-20T10:30]')
    );
  });

  it('should accept custom className', () => {
    render(
      <Wrapper>
        <DateTimeInput source="publishedAt" className="custom-input" />
      </Wrapper>
    );
    expect(input().classList.contains('custom-input')).toBe(true);
  });

  it('should not render label when label is false', () => {
    render(
      <Wrapper>
        <DateTimeInput source="publishedAt" label={false} />
      </Wrapper>
    );
    expect(screen.queryByText('Published at')).toBeNull();
  });

  it('should render as disabled', () => {
    render(
      <Wrapper>
        <DateTimeInput source="publishedAt" disabled />
      </Wrapper>
    );
    expect(input().disabled).toBe(true);
  });

  it('should render as readOnly', () => {
    render(
      <Wrapper>
        <DateTimeInput source="publishedAt" readOnly />
      </Wrapper>
    );
    expect(input().hasAttribute('readonly')).toBe(true);
  });

  it('should change its value when the form value has changed, and reset it', async () => {
    render(
      <Wrapper
        formProps={{
          defaultValues: { publishedAt: '2021-09-11T20:46:20.000Z' },
        }}
      >
        <DateTimeInput source="publishedAt" />
        <DateHelper value="2021-10-20T08:00:00.000Z" />
      </Wrapper>
    );
    fireEvent.click(screen.getByText('Change value'));
    await waitFor(() =>
      expect(input().value).toBe(local('2021-10-20T08:00:00.000Z'))
    );

    fireEvent.click(screen.getByText('Reset'));

    await waitFor(() =>
      expect(input().value).toBe(local('2021-09-11T20:46:20.000Z'))
    );
  });

  it('should change its value when the form value has changed with a custom parse', async () => {
    render(
      <Wrapper
        formProps={{ defaultValues: { publishedAt: new Date('2021-09-11') } }}
      >
        <DateTimeInput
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
    expect(input().value).toBe(local('2021-10-20T00:00:00.000Z'));
  });

  describe('error message', () => {
    it('should not be displayed if field is pristine', () => {
      render(
        <Wrapper>
          <DateTimeInput source="publishedAt" validate={required()} />
        </Wrapper>
      );
      expect(screen.queryByText('Required')).toBeNull();
    });

    it('should be displayed if field has been touched and is invalid', async () => {
      render(
        <Wrapper formProps={{ mode: 'onBlur' }}>
          <DateTimeInput source="publishedAt" validate={required()} />
        </Wrapper>
      );
      act(() => input().focus());
      act(() => input().blur());
      expect(await screen.findByText('Required')).toBeTruthy();
    });
  });
});
