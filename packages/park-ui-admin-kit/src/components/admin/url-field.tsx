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

function UrlFieldImpl<
  RecordType extends Record<string, any> = Record<string, any>,
>(inProps: UrlFieldProps<RecordType>) {
  const { empty, className, defaultValue, source, record, ...rest } = inProps;
  const value: unknown = useFieldValue({ defaultValue, source, record });

  if (isNil(value)) {
    return <FieldEmpty empty={empty} className={className} {...rest} />;
  }

  const url = valueToString(value);
  return (
    <a
      className={cx(link(), className)}
      href={url}
      onClick={stopPropagation}
      {...rest}
    >
      {url}
    </a>
  );
}

UrlFieldImpl.displayName = 'UrlFieldImpl';

/**
 * Displays a URL as a clickable hyperlink.
 *
 * Click events are prevented from bubbling up, making it safe to use in DataTable rows with rowClick.
 *
 * @example
 * <DataTable.Col source="website">
 *   <UrlField source="website" empty="No website available" />
 * </DataTable.Col>
 */
export const UrlField = genericMemo(UrlFieldImpl);

export interface UrlFieldProps<
  RecordType extends Record<string, any> = Record<string, any>,
>
  extends FieldProps<RecordType>, AnchorHTMLAttributes<HTMLAnchorElement> {}
