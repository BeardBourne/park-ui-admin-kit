// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- useFieldValue returns any (the value shape is app-defined) */
/* eslint-disable @typescript-eslint/no-explicit-any -- record shapes are app-defined, as in ra-core's own field types */
import { isNil } from 'es-toolkit';
import { useFieldValue } from 'ra-core';
import type { HTMLAttributes } from 'react';
import { FieldEmpty } from '../../lib/FieldEmpty';
import type { FieldProps } from '../../lib/field.type';

const defaultTransform = (value: unknown) =>
  typeof value === 'string' && value !== '' && !Number.isNaN(Number(value))
    ? Number(value)
    : value;

export function NumberField<
  RecordType extends Record<string, any> = Record<string, any>,
>({
  defaultValue,
  source,
  record,
  empty,
  transform = defaultTransform,
  locales,
  options,
  ...rest
}: NumberFieldProps<RecordType>) {
  const rawValue = useFieldValue({ defaultValue, source, record });

  if (isNil(rawValue)) {
    return <FieldEmpty empty={empty} {...rest} />;
  }

  const value = transform(rawValue);

  return (
    <span {...rest}>
      {typeof value === 'number'
        ? value.toLocaleString(locales, options)
        : String(value)}
    </span>
  );
}

export interface NumberFieldProps<
  RecordType extends Record<string, any> = Record<string, any>,
>
  extends FieldProps<RecordType>, HTMLAttributes<HTMLSpanElement> {
  locales?: string | Array<string>;
  options?: Intl.NumberFormatOptions;
  transform?: (value: unknown) => unknown;
}
