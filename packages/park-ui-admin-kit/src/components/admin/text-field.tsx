// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- useFieldValue returns any (the value shape is app-defined) */
/* eslint-disable @typescript-eslint/no-explicit-any -- record shapes are app-defined, as in ra-core's own field types */
import { isNil } from 'es-toolkit';
import { useFieldValue } from 'ra-core';
import type { HTMLAttributes } from 'react';
import { FieldEmpty } from '../../lib/FieldEmpty';
import type { FieldProps } from '../../lib/field.type';

export function TextField<
  RecordType extends Record<string, any> = Record<string, any>,
>({
  defaultValue,
  source,
  record,
  empty,
  ...rest
}: TextFieldProps<RecordType>) {
  const value = useFieldValue({ defaultValue, source, record });

  if (isNil(value)) {
    return <FieldEmpty empty={empty} {...rest} />;
  }

  return (
    <span {...rest}>{typeof value === 'string' ? value : String(value)}</span>
  );
}

export interface TextFieldProps<
  RecordType extends Record<string, any> = Record<string, any>,
>
  extends FieldProps<RecordType>, HTMLAttributes<HTMLSpanElement> {}
