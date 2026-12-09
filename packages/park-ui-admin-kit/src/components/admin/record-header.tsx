import { css, cx } from 'park-ui-admin-kit/css';
import {
  type RaRecord,
  useGetRecordRepresentation,
  useRecordContext,
  useResourceContext,
} from 'ra-core';
import type { ReactNode } from 'react';
import { isEmptyNode } from '../../lib/isEmptyNode';
import { RecordMenu, type RecordMenuItem } from './record-menu';

const header = css({
  alignItems: 'flex-start',
  display: 'flex',
  flexWrap: 'wrap',
  gap: '4',
  justifyContent: 'space-between',
  my: '2',
});
const main = css({
  display: 'flex',
  flex: '1',
  flexDirection: 'column',
  gap: '2',
  minW: '0',
});
const titleClass = css({
  fontSize: '2xl',
  fontWeight: 'bold',
  letterSpacing: 'tight',
});
const facts = css({
  alignItems: 'flex-start',
  columnGap: '8',
  display: 'flex',
  flexWrap: 'wrap',
  rowGap: '3',
});
const actionsClass = css({ alignItems: 'center', display: 'flex', gap: '2' });

/**
 * The top of a record's page: its title, a row of labelled facts, and its actions, the rarer ones in a 「⋯」 menu.
 * Give it `RecordField`s as children for the facts; they wrap onto more rows on narrow screens. Renders nothing until
 * the record is loaded.
 *
 * @example
 * <ShowBase>
 *   <RecordHeader
 *     actions={<EditButton />}
 *     menuItems={[{ value: 'archive', label: 'Archive', onSelect: archive }]}
 *   >
 *     <RecordField source="status" />
 *     <RecordField source="updated_at" field={DateField} />
 *   </RecordHeader>
 * </ShowBase>
 */
export function RecordHeader(props: RecordHeaderProps) {
  const {
    actions,
    children,
    className,
    description,
    menuItems = [],
    title,
  } = props;
  const resource = useResourceContext(props);
  const record = useRecordContext(props);
  const getRecordRepresentation = useGetRecordRepresentation(resource);

  return record === undefined ? null : (
    <div className={cx(header, className)}>
      <div className={main}>
        <h2 className={titleClass}>
          {title ?? getRecordRepresentation(record)}
        </h2>
        {isEmptyNode(children) ? null : <div className={facts}>{children}</div>}
        {description}
      </div>
      {isEmptyNode(actions) && menuItems.length === 0 ? null : (
        <div className={actionsClass}>
          {actions}
          <RecordMenu items={menuItems} />
        </div>
      )}
    </div>
  );
}

export interface RecordHeaderProps {
  /** The labelled facts under the title, e.g. `RecordField`s. */
  children?: ReactNode;
  className?: string;
  /** Default: the record's representation (`recordRepresentation` of its `<Resource>`). */
  title?: ReactNode;
  /** Under the facts, e.g. a note on the record. */
  description?: ReactNode;
  /** The main actions, at the end of the title row. */
  actions?: ReactNode;
  /** The rarer actions, in a 「⋯」 menu after `actions`. */
  menuItems?: ReadonlyArray<RecordMenuItem>;
  resource?: string;
  record?: RaRecord;
}
