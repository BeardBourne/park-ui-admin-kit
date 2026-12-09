// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-explicit-any -- record shapes are app-defined, as in ra-core's own field types */
import { css, cx } from 'park-ui-admin-kit/css';
import { Check, type LucideIcon, X } from 'lucide-react';
import { type RaRecord, useFieldValue, useTranslate } from 'ra-core';
import type { FieldProps } from '../../lib/field.type';
import { Tooltip } from '../ui/tooltip';

const icon = css({ boxSize: '5', color: 'fg.default' });

/**
 * Displays a boolean value as a check or close icon, with a tooltip holding its label.
 *
 * @example
 * <Show>
 *   <SimpleShowLayout>
 *     <BooleanField source="is_published" />
 *     <BooleanField source="allow_comments" />
 *   </SimpleShowLayout>
 * </Show>
 */
export function BooleanField<RecordType extends RaRecord = any>({
  source,
  record,
  defaultValue,
  className,
  TrueIcon = Check,
  FalseIcon = X,
  valueLabelFalse,
  valueLabelTrue,
  looseValue = false,
  empty = null,
}: BooleanFieldProps<RecordType>) {
  const value: unknown = useFieldValue({ source, record, defaultValue });
  const translate = useTranslate();

  if (!looseValue && typeof value !== 'boolean') {
    return <>{empty}</>;
  }

  const isTruthyValue = value === true || (looseValue && Boolean(value));
  const label =
    (isTruthyValue ? valueLabelTrue : valueLabelFalse) ??
    (isTruthyValue ? 'ra.boolean.true' : 'ra.boolean.false');
  const translatedLabel = translate(label, { _: label });
  const iconProps = {
    role: 'img',
    'aria-label': translatedLabel,
    className: cx(icon, className),
  };
  const iconElement = isTruthyValue
    ? TrueIcon && <TrueIcon {...iconProps} />
    : FalseIcon && <FalseIcon {...iconProps} />;

  return <Tooltip content={translatedLabel}>{iconElement ?? <div />}</Tooltip>;
}

export interface BooleanFieldProps<
  RecordType extends RaRecord = any,
> extends FieldProps<RecordType> {
  className?: string;
  defaultValue?: unknown;
  TrueIcon?: LucideIcon | null;
  FalseIcon?: LucideIcon | null;
  valueLabelTrue?: string;
  valueLabelFalse?: string;
  looseValue?: boolean;
}
