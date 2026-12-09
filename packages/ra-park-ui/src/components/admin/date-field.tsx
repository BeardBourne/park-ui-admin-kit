// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- useFieldValue returns any (the value shape is app-defined) */
/* eslint-disable @typescript-eslint/no-explicit-any -- record shapes are app-defined, as in ra-core's own field types */
import { isNil } from 'es-toolkit';
import { useFieldValue } from 'ra-core';
import type { HTMLAttributes } from 'react';
import { FieldEmpty } from '../../lib/FieldEmpty';
import type { FieldProps } from '../../lib/field.type';
import { genericMemo } from '../../lib/genericMemo';

const formatDate = (
  date: Date,
  {
    value,
    showDate,
    showTime,
    locales,
    options,
  }: {
    value: unknown;
    showDate: boolean;
    showTime: boolean;
    locales?: Intl.LocalesArgument;
    options?: Intl.DateTimeFormatOptions;
  }
) => {
  if (showTime && showDate) {
    return date.toLocaleString(locales, options);
  }
  if (showDate) {
    // If input is a date string (e.g. '2022-02-15') without time and time zone,
    // force timezone to UTC to fix issue with people in negative time zones
    // who may see a different date when calling toLocaleDateString().
    const dateOptions =
      options ??
      (typeof value === 'string' && value.length <= 10
        ? { timeZone: 'UTC' }
        : undefined);
    return date.toLocaleDateString(locales, dateOptions);
  }
  return date.toLocaleTimeString(locales, options);
};

const defaultTransform = (value: unknown) =>
  value instanceof Date
    ? value
    : typeof value === 'string' || typeof value === 'number'
      ? new Date(value)
      : undefined;

/**
 * Display a date value as a locale string.
 *
 * Uses Intl.DateTimeFormat() if available, passing the locales and options props as arguments.
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleString
 * @example
 * <DateField source="published_at" />
 * // renders the record { id: 1234, published_at: new Date('2012-11-07') } as
 * <span>07/11/2012</span>
 *
 * <DateField source="share" options={{ weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }} />
 * // renders the record { id: 1234, new Date('2012-11-07') } as
 * <span>Wednesday, November 7, 2012</span>
 *
 * <DateField source="price" locales="fr-FR" options={{ weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }} />
 * // renders the record { id: 1234, new Date('2012-11-07') } as
 * <span>mercredi 7 novembre 2012</span>
 */
function DateFieldImpl<
  RecordType extends Record<string, any> = Record<string, any>,
>(inProps: DateFieldProps<RecordType>) {
  const {
    empty,
    locales,
    options,
    showTime = false,
    showDate = true,
    transform = defaultTransform,
    source,
    record,
    defaultValue,
    ...rest
  } = inProps;

  if (!showTime && !showDate) {
    throw new Error(
      '<DateField> cannot have showTime and showDate false at the same time'
    );
  }

  const value = useFieldValue({ source, record, defaultValue });
  if (isNil(value) || value === '') {
    return <FieldEmpty empty={empty} {...rest} />;
  }

  const date = transform(value);
  return (
    <span {...rest}>
      {date
        ? formatDate(date, { value, showDate, showTime, locales, options })
        : ''}
    </span>
  );
}

DateFieldImpl.displayName = 'DateFieldImpl';

export const DateField = genericMemo(DateFieldImpl);

export interface DateFieldProps<
  RecordType extends Record<string, any> = Record<string, any>,
>
  extends FieldProps<RecordType>, HTMLAttributes<HTMLSpanElement> {
  locales?: Intl.LocalesArgument;
  options?: Intl.DateTimeFormatOptions;
  showTime?: boolean;
  showDate?: boolean;
  transform?: (value: unknown) => Date | undefined;
}
