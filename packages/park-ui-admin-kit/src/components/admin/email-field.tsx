// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-explicit-any -- record shapes are app-defined, as in ra-core's own field types */
import { cx } from 'park-ui-admin-kit/css';
import { link } from 'park-ui-admin-kit/recipes';
import { isNil } from 'es-toolkit';
import { useFieldValue } from 'ra-core';
import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { FieldEmpty } from '../../lib/FieldEmpty';
import type { FieldProps } from '../../lib/field.type';
import { genericMemo } from '../../lib/genericMemo';
import { valueToString } from '../../lib/valueToString';

// useful to prevent click bubbling in a DataTable with rowClick
const stopPropagation = (e: MouseEvent<HTMLAnchorElement>) =>
  e.stopPropagation();

function EmailFieldImpl<
  RecordType extends Record<string, any> = Record<string, any>,
>(inProps: EmailFieldProps<RecordType>) {
  const { className, empty, defaultValue, source, record, ...rest } = inProps;
  const value: unknown = useFieldValue({ defaultValue, source, record });

  if (isNil(value)) {
    return <FieldEmpty empty={empty} className={className} {...rest} />;
  }

  const email = valueToString(value);
  return (
    <a
      className={cx(link(), className)}
      href={`mailto:${email}`}
      onClick={stopPropagation}
      {...rest}
    >
      {email}
    </a>
  );
}

EmailFieldImpl.displayName = 'EmailFieldImpl';

/**
 * Displays an email address as a clickable mailto link.
 *
 * Click events are prevented from bubbling up, making it safe to use in DataTable rows with rowClick.
 * To be used with RecordField or DataTable.Col components, or anywhere a RecordContext is available.
 *
 * @example
 * <DataTable.Col source="email" field={EmailField} />
 */
export const EmailField = genericMemo(EmailFieldImpl);

export interface EmailFieldProps<
  RecordType extends Record<string, any> = Record<string, any>,
>
  extends FieldProps<RecordType>, AnchorHTMLAttributes<HTMLAnchorElement> {}
