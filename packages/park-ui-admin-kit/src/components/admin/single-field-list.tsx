// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-explicit-any -- record shapes are app-defined, as in ra-core's own list types */
import { css, cx } from 'park-ui-admin-kit/css';
import {
  type RaRecord,
  RecordContextProvider,
  RecordRepresentation,
  useListContext,
} from 'ra-core';
import type { ReactNode } from 'react';
import { isEmptyNode } from '../../lib/isEmptyNode';
import { Badge } from '../ui/badge';

const row = css({ display: 'flex', gap: '2' });

function DefaultChildren() {
  return (
    <Badge variant="outline">
      <RecordRepresentation />
    </Badge>
  );
}

/**
 * Renders a horizontal list of records from a ListContext, displaying each as a badge.
 *
 * Use it inside ArrayField, ReferenceArrayField, or ReferenceManyField to display records in a compact inline format.
 * By default, it renders each record with its record representation.
 *
 * @example
 * <RecordField label="Tags">
 *   <ReferenceArrayField reference="tags" source="tag_ids">
 *     <SingleFieldList>
 *       <TextField source="name" />
 *     </SingleFieldList>
 *   </ReferenceArrayField>
 * </RecordField>
 */
export function SingleFieldList<RecordType extends RaRecord = any>({
  children,
  render,
  className,
}: SingleFieldListProps<RecordType>) {
  const { data } = useListContext<RecordType>();

  return (
    <div className={cx(row, className)}>
      {data?.map((record, index) => (
        <RecordContextProvider key={index} value={record}>
          {render ? (
            render(record, index)
          ) : isEmptyNode(children) ? (
            <DefaultChildren />
          ) : (
            children
          )}
        </RecordContextProvider>
      ))}
    </div>
  );
}

export interface SingleFieldListProps<RecordType extends RaRecord = any> {
  children?: ReactNode;
  render?: (record: RecordType, index: number) => ReactNode;
  className?: string;
}
