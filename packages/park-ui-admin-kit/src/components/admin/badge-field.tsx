// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment -- useFieldValue returns any (the value shape is app-defined) */
import { isNil } from 'es-toolkit';
import { type RaRecord, useFieldValue, useTranslate } from 'ra-core';
import type { FieldProps } from '../../lib/field.type';
import { valueToString } from '../../lib/valueToString';
import { Badge, type BadgeProps } from '../ui/badge';

/**
 * Displays a text value inside a Park UI badge.
 *
 * Use it to highlight status values, tags, or categorical information.
 * To be used with RecordField or DataTable.Col components, or anywhere a RecordContext is available.
 *
 * @example
 * <DataTable.Col source="status">
 *   <BadgeField source="status" variant="solid" colorPalette="green" />
 * </DataTable.Col>
 */
export function BadgeField<RecordType extends RaRecord = RaRecord>({
  defaultValue,
  source,
  record,
  empty,
  variant = 'outline',
  ...rest
}: BadgeFieldProps<RecordType>) {
  const value: unknown = useFieldValue({ defaultValue, source, record });
  const translate = useTranslate();

  if (isNil(value)) {
    return typeof empty === 'string' && empty !== ''
      ? translate(empty, { _: empty })
      : empty;
  }

  return (
    <Badge variant={variant} {...rest}>
      {valueToString(value)}
    </Badge>
  );
}

export interface BadgeFieldProps<RecordType extends RaRecord = RaRecord>
  extends FieldProps<RecordType>, BadgeProps {}
