// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-explicit-any -- record shapes are app-defined, as in ra-core's own field types */
import { css, cx } from 'park-ui-admin-kit/css';
import { link } from 'park-ui-admin-kit/recipes';
import { isNil } from 'es-toolkit';
import {
  type ExtractRecordPaths,
  type HintedString,
  useFieldValue,
  useRecordContext,
  useTranslate,
} from 'ra-core';
import type { HTMLAttributes, MouseEvent } from 'react';
import { isEmptyNode } from '../../lib/isEmptyNode';
import type { FieldProps } from '../../lib/field.type';
import { readPathString } from '../../lib/readPathString';
import { valueToString } from '../../lib/valueToString';

const inlineBlock = css({ display: 'inline-block' });

// useful to prevent click bubbling in a DataTable with rowClick
const stopPropagation = (e: MouseEvent<HTMLAnchorElement>) =>
  e.stopPropagation();

/**
 * Displays a downloadable file link with customizable title and target.
 *
 * It supports arrays of files and prevents click bubbling in DataTable rows.
 * To be used with RecordField or DataTable.Col components, or anywhere a RecordContext is available.
 *
 * @example
 * <FileField source="url" title="title" />
 * // renders the record { id: 123, url: 'doc.pdf', title: 'Presentation' } as
 * <div><a href="doc.pdf" title="Presentation">Presentation</a></div>
 */
export function FileField<
  RecordType extends Record<string, any> = Record<string, any>,
>(props: FileFieldProps<RecordType>) {
  const {
    className,
    empty,
    title,
    src,
    target,
    download,
    defaultValue,
    source,
    record,
    ...rest
  } = props;
  const sourceValue: unknown = useFieldValue({ defaultValue, source, record });
  const contextRecord = useRecordContext({ record });
  const translate = useTranslate();

  if (
    isNil(sourceValue) ||
    (Array.isArray(sourceValue) && sourceValue.length === 0)
  ) {
    return isEmptyNode(empty) ? null : (
      <div className={cx(inlineBlock, className)} {...rest}>
        {typeof empty === 'string' ? translate(empty, { _: empty }) : empty}
      </div>
    );
  }

  if (Array.isArray(sourceValue)) {
    return (
      <ul className={cx(inlineBlock, className)} {...rest}>
        {sourceValue.map((file: unknown, index) => {
          const fileTitleValue = readPathString(file, title, title);
          return (
            <li key={index}>
              <a
                className={link()}
                href={readPathString(file, src, title)}
                title={fileTitleValue}
                target={target}
                download={download}
                onClick={stopPropagation}
              >
                {fileTitleValue}
              </a>
            </li>
          );
        })}
      </ul>
    );
  }

  const titleValue = readPathString(contextRecord, title, title);
  return (
    <div className={cx(inlineBlock, className)} {...rest}>
      <a
        className={link()}
        href={valueToString(sourceValue)}
        title={titleValue}
        target={target}
        download={download}
        onClick={stopPropagation}
      >
        {titleValue}
      </a>
    </div>
  );
}

export interface FileFieldProps<
  RecordType extends Record<string, any> = Record<string, any>,
>
  extends FieldProps<RecordType>, HTMLAttributes<HTMLElement> {
  /**
   * The source of the link to the file, for an array of files.
   */
  src?: string;
  title?: HintedString<ExtractRecordPaths<RecordType>>;
  target?: HTMLAnchorElement['target'];
  download?: HTMLAnchorElement['download'];
}
