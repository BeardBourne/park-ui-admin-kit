// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { keepPreviousData } from '@tanstack/react-query';
import {
  type InferredElement,
  type InferredTypeMap,
  ListBase,
  type RaRecord,
  useListContext,
  useLocation,
  usePrevious,
  useResourceContext,
} from 'ra-core';
import {
  firstChildSource,
  firstInferredSource,
  indentChildren,
  type InferredElementProps,
  inferredProp,
  isDevelopment,
  useGuessedElement,
} from '../../lib/useGuessedElement';
import { ArrayField } from './array-field';
import { BadgeField } from './badge-field';
import { BooleanField } from './boolean-field';
import { DataTable } from './data-table';
import { GuesserEmpty } from './guesser-empty';
import { type ListProps, ListView, type ListViewProps } from './list';
import { ReferenceArrayField } from './reference-array-field';
import { ReferenceField } from './reference-field';
import { SingleFieldList } from './single-field-list';

const listFieldTypes = {
  table: {
    component: ({ children }: InferredElementProps) => (
      <DataTable>{children}</DataTable>
    ),
    representation: (_props: unknown, children: Array<InferredElement>) =>
      `        <DataTable>
${indentChildren(children)}
        </DataTable>`,
  },
  reference: {
    component: (props: InferredElementProps) => (
      <DataTable.Col source={inferredProp(props, 'source')}>
        <ReferenceField
          source={inferredProp(props, 'source')}
          reference={inferredProp(props, 'reference')}
        />
      </DataTable.Col>
    ),
    representation: (props: InferredElementProps) =>
      `<DataTable.Col source="${inferredProp(props, 'source')}">
                <ReferenceField source="${inferredProp(props, 'source')}" reference="${inferredProp(props, 'reference')}" />
            </DataTable.Col>`,
  },
  array: {
    component: (props: InferredElementProps) => (
      <DataTable.Col source={inferredProp(props, 'source')}>
        <ArrayField source={inferredProp(props, 'source')}>
          <SingleFieldList>
            <BadgeField source={firstChildSource(props.children)} />
          </SingleFieldList>
        </ArrayField>
      </DataTable.Col>
    ),
    representation: (
      props: InferredElementProps,
      children: Array<InferredElement>
    ) =>
      `<DataTable.Col source="${inferredProp(props, 'source')}">
                <ArrayField source="${inferredProp(props, 'source')}">
                    <SingleFieldList>
                        <BadgeField source="${firstInferredSource(children)}" />
                    </SingleFieldList>
                </ArrayField>
            </DataTable.Col>`,
  },
  referenceArray: {
    component: (props: InferredElementProps) => (
      <DataTable.Col source={inferredProp(props, 'source')}>
        <ReferenceArrayField
          source={inferredProp(props, 'source')}
          reference={inferredProp(props, 'reference')}
        />
      </DataTable.Col>
    ),
    representation: (props: InferredElementProps) =>
      `<DataTable.Col source="${inferredProp(props, 'source')}">
                <ReferenceArrayField source="${inferredProp(props, 'source')}" reference="${inferredProp(props, 'reference')}" />
            </DataTable.Col>`,
  },
  boolean: {
    component: (props: InferredElementProps) => (
      <DataTable.Col source={inferredProp(props, 'source')}>
        <BooleanField source={inferredProp(props, 'source')} />
      </DataTable.Col>
    ),
    representation: (props: InferredElementProps) =>
      `<DataTable.Col source="${inferredProp(props, 'source')}">
                <BooleanField source="${inferredProp(props, 'source')}" />
            </DataTable.Col>`,
  },
  // Identifiers stay plain text, not right-aligned and locale-formatted like other numbers.
  id: {
    component: (props: InferredElementProps) => (
      <DataTable.Col source={inferredProp(props, 'source')} />
    ),
    representation: (props: InferredElementProps) =>
      `<DataTable.Col source="${inferredProp(props, 'source')}" />`,
  },
  number: {
    component: (props: InferredElementProps) => (
      <DataTable.NumberCol source={inferredProp(props, 'source')} />
    ),
    representation: (props: InferredElementProps) =>
      `<DataTable.NumberCol source="${inferredProp(props, 'source')}" />`,
  },
  string: {
    component: (props: InferredElementProps) => (
      <DataTable.Col source={inferredProp(props, 'source')} />
    ),
    representation: (props: InferredElementProps) =>
      `<DataTable.Col source="${inferredProp(props, 'source')}" />`,
  },
} satisfies InferredTypeMap;

function ListViewGuesser<RecordType extends RaRecord = RaRecord>({
  enableLog = isDevelopment,
  ...rest
}: Omit<ListViewProps<RecordType>, 'children'> & { enableLog?: boolean }) {
  const { data } = useListContext();
  const child = useGuessedElement({
    view: 'List',
    records: data,
    types: listFieldTypes,
    root: 'table',
    enableLog,
  });
  return <ListView<RecordType> {...rest}>{child}</ListView>;
}

/**
 * A list page that guesses its DataTable columns from the records.
 *
 * Inspects the first page of records to infer the field types, and logs the code of the guessed list to the console in
 * development. Useful for rapid prototyping.
 *
 * @example
 * <Admin dataProvider={dataProvider}>
 *   <Resource name="posts" list={ListGuesser} />
 * </Admin>
 */
export function ListGuesser<RecordType extends RaRecord = RaRecord>(
  props: Omit<ListProps<RecordType>, 'children'> & { enableLog?: boolean }
) {
  const {
    debounce,
    disableAuthentication,
    disableSyncWithLocation,
    empty,
    exporter,
    filter,
    filterDefaultValues,
    perPage,
    resource,
    sort,
    ...rest
  } = props;
  // Re-renders on every list parameter change (sort, page, …), so the ListBase below picks it up.
  useLocation();
  // Keeps the previous page's data while the next one loads, unless the resource changes.
  const resourceFromContext = useResourceContext(props);
  // eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- ra-core declares usePrevious as returning `undefined`; it returns the previous value
  const previousResource: unknown = usePrevious(resourceFromContext);
  const isSameResource = previousResource === resourceFromContext;
  return (
    <ListBase<RecordType>
      debounce={debounce}
      disableAuthentication={disableAuthentication}
      disableSyncWithLocation={disableSyncWithLocation}
      empty={empty === undefined ? <GuesserEmpty /> : empty}
      exporter={exporter}
      filter={filter}
      filterDefaultValues={filterDefaultValues}
      perPage={perPage}
      resource={resource}
      queryOptions={{
        placeholderData: isSameResource ? keepPreviousData : undefined,
      }}
      sort={sort}
    >
      <ListViewGuesser<RecordType> {...rest} />
    </ListBase>
  );
}
