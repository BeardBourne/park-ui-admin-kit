// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-explicit-any -- record shapes are app-defined, as in ra-core's own field types */
import { cx } from 'park-ui-admin-kit/css';
import { isNil } from 'es-toolkit';
import {
  type ExtractRecordPaths,
  type HintedString,
  useFieldValue,
  useRecordContext,
} from 'ra-core';
import type { HTMLAttributes } from 'react';
import { FieldEmpty } from '../../lib/FieldEmpty';
import type { FieldProps } from '../../lib/field.type';
import { readPathString } from '../../lib/readPathString';
import { valueToString } from '../../lib/valueToString';

/**
 * Displays an image or a list of images from a record field inside an img element or a ul of img elements.
 *
 * @example
 * <ImageField
 *   source="avatar_url"
 *   className={css({ '& img': { boxSize: '8', borderRadius: 'full' } })}
 * />
 */
export function ImageField<
  RecordType extends Record<string, any> = Record<string, any>,
>(props: ImageFieldProps<RecordType>) {
  const { src, defaultValue, source, record, empty, title, ...rest } = props;
  const value: unknown = useFieldValue({ defaultValue, source, record });
  const contextRecord = useRecordContext({ record });

  // the field may render either an empty element, an image, or a ul.
  // We always apply the rest props to an enclosing span to allow styling each case.
  if (isNil(value)) {
    return (
      <FieldEmpty
        empty={empty}
        {...rest}
        className={cx('image-empty', rest.className)}
      />
    );
  }

  if (Array.isArray(value)) {
    return (
      <span {...rest} className={cx('image-list', rest.className)}>
        <ul>
          {value.map((file: unknown, index) => {
            const fileTitleValue = readPathString(file, title, title);
            return (
              <li key={index}>
                <img
                  alt={fileTitleValue}
                  title={fileTitleValue}
                  src={readPathString(file, src, title)}
                />
              </li>
            );
          })}
        </ul>
      </span>
    );
  }

  const titleValue = readPathString(contextRecord, title, title);
  return (
    <span {...rest} className={cx('image-single', rest.className)}>
      <img title={titleValue} alt={titleValue} src={valueToString(value)} />
    </span>
  );
}

export interface ImageFieldProps<
  RecordType extends Record<string, any> = Record<string, any>,
>
  extends
    FieldProps<RecordType>,
    Omit<HTMLAttributes<HTMLSpanElement>, 'defaultValue'> {
  defaultValue?: unknown;
  src?: string;
  title?: HintedString<ExtractRecordPaths<RecordType>>;
}
