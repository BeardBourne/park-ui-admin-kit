// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- useFieldValue returns any (the id shape is app-defined) */
import type { UseQueryOptions } from '@tanstack/react-query';
import { isNil } from 'es-toolkit';
import {
  type ExtractRecordPaths,
  LinkBase,
  type LinkToType,
  type RaRecord,
  ReferenceFieldBase,
  type UseReferenceFieldControllerResult,
  useFieldValue,
  useGetRecordRepresentation,
  useReferenceFieldContext,
  useTranslate,
} from 'ra-core';
import type { MouseEvent, ReactNode } from 'react';
import { isEmptyNode } from '../../lib/isEmptyNode';

// useful to prevent click bubbling in a datagrid with rowClick
const stopPropagation = (e: MouseEvent<HTMLAnchorElement>) =>
  e.stopPropagation();

export function ReferenceFieldView<
  ReferenceRecordType extends RaRecord = RaRecord,
>(props: ReferenceFieldViewProps<ReferenceRecordType>) {
  const {
    children,
    className,
    empty,
    error: errorElement,
    render,
    reference,
    loading,
  } = props;
  const referenceFieldContext = useReferenceFieldContext();
  const { error, link, isPending, referenceRecord } = referenceFieldContext;
  const getRecordRepresentation = useGetRecordRepresentation(reference);
  const translate = useTranslate();

  if (error && errorElement !== false) {
    return errorElement;
  }
  if (isPending && loading !== false) {
    return loading;
  }
  if (!referenceRecord && empty !== false) {
    return typeof empty === 'string' ? (
      <>{empty && translate(empty, { _: empty })}</>
    ) : (
      empty
    );
  }

  const child = render ? (
    render(referenceFieldContext)
  ) : isEmptyNode(children) ? (
    <span>{getRecordRepresentation(referenceRecord)}</span>
  ) : (
    children
  );

  return typeof link === 'string' ? (
    <div className={className}>
      <LinkBase to={link} onClick={stopPropagation}>
        {child}
      </LinkBase>
    </div>
  ) : (
    <>{child}</>
  );
}

export function ReferenceField<
  RecordType extends RaRecord = RaRecord,
  ReferenceRecordType extends RaRecord = RaRecord,
>(props: ReferenceFieldProps<RecordType, ReferenceRecordType>) {
  const { loading, error, empty, render, ...rest } = props;
  const id = useFieldValue<RecordType>(props);
  const translate = useTranslate();

  return isNil(id) ? (
    typeof empty === 'string' ? (
      <>{empty && translate(empty, { _: empty })}</>
    ) : (
      empty
    )
  ) : (
    <ReferenceFieldBase {...rest}>
      <ReferenceFieldView<ReferenceRecordType>
        render={render}
        loading={loading}
        error={error}
        {...rest}
      />
    </ReferenceFieldBase>
  );
}

export interface ReferenceFieldProps<
  RecordType extends RaRecord = RaRecord,
  ReferenceRecordType extends RaRecord = RaRecord,
> extends Partial<ReferenceFieldViewProps<ReferenceRecordType>> {
  children?: ReactNode;
  queryOptions?: UseQueryOptions<Array<RaRecord>, Error> & {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- opaque data-provider meta
    meta?: any;
  };
  record?: RecordType;
  reference: string;
  translateChoice?: ((record: ReferenceRecordType) => string) | boolean;
  link?: LinkToType;
  source: ExtractRecordPaths<RecordType>;
}

export interface ReferenceFieldViewProps<
  ReferenceRecordType extends RaRecord = RaRecord,
> {
  children?: ReactNode;
  className?: string;
  empty?: ReactNode;
  loading?: ReactNode;
  render?: (props: UseReferenceFieldControllerResult) => ReactNode;
  reference: string;
  source: string;
  resource?: string;
  translateChoice?: ((record: ReferenceRecordType) => string) | boolean;
  resourceLinkPath?: LinkToType;
  error?: ReactNode;
}
