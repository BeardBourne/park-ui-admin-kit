// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-explicit-any -- record shapes are app-defined, as in ra-core's own field types */
import type { BaseFieldProps } from 'ra-core';
import type { ReactNode } from 'react';

export interface FieldProps<
  RecordType extends Record<string, any> = Record<string, any>,
> extends Omit<BaseFieldProps<RecordType>, 'resource'> {
  /**
   * The component to display when the field value is empty. Defaults to empty string.
   *
   * @example
   * const PostList = () => (
   *     <List>
   *         <DataTable>
   *             <TextField source="title" />
   *             <TextField source="author" empty="missing data" />
   *         </DataTable>
   *     </List>
   * );
   */
  empty?: ReactNode;
}
