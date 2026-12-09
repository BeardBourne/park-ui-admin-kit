// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-explicit-any -- record shapes are app-defined, as in ra-core's own field types */
import { css, cx } from 'park-ui-admin-kit/css';
import {
  type ExtractRecordPaths,
  FieldTitle,
  type HintedString,
  useRecordContext,
  useResourceContext,
  useTranslate,
} from 'ra-core';
import {
  createElement,
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { isEmptyNode } from '../../lib/isEmptyNode';
import { TextField } from './text-field';

const wrapper = css({ display: 'flex' });
const column = css({ flexDirection: 'column' });
const row = css({ flexDirection: 'row' });
const labelBase = css({ color: 'fg.muted' });
const labelColumn = css({ fontSize: 'xs' });
const labelRow = css({ display: 'block', minW: '50' });
const value = css({ flex: '1' });

const renderValue = (
  rendered: ReactNode,
  empty: ReactNode,
  translate: ReturnType<typeof useTranslate>
) =>
  isEmptyNode(rendered)
    ? typeof empty === 'string'
      ? translate(empty, { _: empty })
      : empty
    : rendered;

export function RecordField<
  RecordType extends Record<string, any> = Record<string, any>,
>(props: RecordFieldProps<RecordType>) {
  const {
    children,
    className,
    empty,
    field,
    label,
    render,
    resource: _resource,
    source,
    record: recordProp,
    variant,
    ...rest
  } = props;
  const resource = useResourceContext(props);
  const record = useRecordContext<RecordType>({ recordProp });
  const translate = useTranslate();

  if (source === undefined && isEmptyNode(label) && render === undefined) {
    return null;
  }

  return (
    <div
      className={cx(className, wrapper, variant === 'inline' ? row : column)}
      {...rest}
    >
      {label !== '' && label !== false ? (
        <div
          className={cx(
            labelBase,
            variant === 'inline' ? labelRow : labelColumn
          )}
        >
          <FieldTitle
            label={label}
            source={source}
            resource={resource}
            isRequired={false}
          />
        </div>
      ) : null}
      {!isEmptyNode(children) ? (
        <span className={value}>{children}</span>
      ) : render ? (
        record && (
          <span className={value}>
            {renderValue(render(record), empty, translate)}
          </span>
        )
      ) : field !== undefined ? (
        createElement(field, { source, empty, className: value })
      ) : source !== undefined ? (
        <TextField source={source} empty={empty} className={value} />
      ) : null}
    </div>
  );
}

export interface RecordFieldProps<
  RecordType extends Record<string, any> = Record<string, any>,
> extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
  empty?: ReactNode;
  field?: ElementType;
  label?: ReactNode;
  render?: (record: RecordType) => ReactNode;
  resource?: string;
  source?: NoInfer<HintedString<ExtractRecordPaths<RecordType>>>;
  record?: RecordType;
  variant?: 'default' | 'inline';
}
