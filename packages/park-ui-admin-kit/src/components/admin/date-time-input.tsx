// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- ra-core's useInput returns an any-typed field */
import { cx } from 'park-ui-admin-kit/css';
import { isNil } from 'es-toolkit';
import { FieldTitle, type InputProps, useInput } from 'ra-core';
import type { ComponentProps } from 'react';
import { Input } from '../ui/input';
import { nativePickerInput, useNativeDateInput } from './date-input';
import { FormError, FormField, FormLabel } from './form';
import { InputHelperText } from './input-helper-text';

/**
 * @returns A standardized datetime (yyyy-MM-ddThh:mm), to be passed to an <input type="datetime-local" />
 */
const convertDateToString = (value: Date) =>
  Number.isNaN(value.getDate())
    ? ''
    : `${[
        value.getFullYear().toString().padStart(4, '0'),
        (value.getMonth() + 1).toString().padStart(2, '0'),
        value.getDate().toString().padStart(2, '0'),
      ].join('-')}T${[
        value.getHours().toString().padStart(2, '0'),
        value.getMinutes().toString().padStart(2, '0'),
      ].join(':')}`;

// yyyy-MM-ddThh:mm
const dateTimeRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

/**
 * Converts a date from the dataProvider, with timezone, to a date string without timezone for an
 * <input type="datetime-local" />.
 */
const formatDateTime = (value: string | Date | null | undefined) =>
  isNil(value) || value === ''
    ? ''
    : value instanceof Date
      ? convertDateToString(value)
      : dateTimeRegex.test(value)
        ? value
        : convertDateToString(new Date(value));

// Converts a date string entered in a datetime-local input into an ISO date, using the browser timezone. A cleared
// input becomes null: `new Date('').toISOString()` would throw.
const convertDateStringToISO = (date: string) =>
  date === '' ? null : new Date(date).toISOString();

/**
 * Date and time picker input for editing datetime values.
 *
 * Renders a native browser datetime-local picker. Expects and returns ISO 8601 strings (e.g.
 * '2025-11-17T10:10:32.390Z'), converting other formats like Date objects or timestamps.
 *
 * @example
 * <DateTimeInput source="starts_at" />
 */
export function DateTimeInput({
  className,
  defaultValue,
  format = formatDateTime,
  parse = convertDateStringToISO,
  label,
  helperText,
  onBlur,
  onChange,
  onFocus,
  source,
  resource,
  validate,
  disabled,
  readOnly,
  ...rest
}: DateTimeInputProps) {
  const { field, id, isRequired } = useInput({
    defaultValue,
    onBlur,
    resource,
    source,
    validate,
    disabled,
    readOnly,
    format,
    parse,
    ...rest,
  });
  const nativeInput = useNativeDateInput({
    field,
    onChange,
    onFocus,
    isValid: (input) =>
      input.value === '' || !Number.isNaN(new Date(input.value).getTime()),
  });

  return (
    <FormField id={id} className={className} name={field.name}>
      {label !== false && (
        <FormLabel>
          <FieldTitle
            label={label}
            source={source}
            resource={resource}
            isRequired={isRequired}
          />
        </FormLabel>
      )}
      <Input
        ref={nativeInput.ref}
        name={field.name}
        defaultValue={format(nativeInput.initialValue)}
        key={nativeInput.inputKey}
        type="datetime-local"
        onChange={nativeInput.handleChange}
        onFocus={nativeInput.handleFocus}
        onBlur={nativeInput.handleBlur}
        className={cx(
          'ra-input',
          `ra-input-${source}`,
          nativePickerInput,
          className
        )}
        disabled={disabled === true || readOnly === true}
        readOnly={readOnly}
      />
      <InputHelperText helperText={helperText} />
      <FormError />
    </FormField>
  );
}

export type DateTimeInputProps = Omit<InputProps, 'defaultValue'> & {
  defaultValue?: string | number | Date;
} & Omit<ComponentProps<'input'>, 'defaultValue' | 'type' | 'color' | 'size'>;
