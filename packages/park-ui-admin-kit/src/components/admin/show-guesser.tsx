// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css } from 'park-ui-admin-kit/css';
import { isNil } from 'es-toolkit';
import {
  type InferredElement,
  type InferredTypeMap,
  ShowBase,
  useShowContext,
  useTranslate,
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
import { DateField } from './date-field';
import { NumberField } from './number-field';
import { RecordField } from './record-field';
import { ReferenceArrayField } from './reference-array-field';
import { ReferenceField } from './reference-field';
import { ShowView, type ShowViewProps } from './show';
import { SingleFieldList } from './single-field-list';

const layout = css({ display: 'flex', flexDirection: 'column', gap: '4' });

function GuessedBooleanField({ source }: { source: string }) {
  const translate = useTranslate();
  return (
    <RecordField
      source={source}
      render={(record) =>
        translate(
          record[source] === true ? 'ra.boolean.true' : 'ra.boolean.false'
        )
      }
    />
  );
}

const showFieldTypes = {
  show: {
    component: ({ children }: InferredElementProps) => (
      <div className={layout}>{children}</div>
    ),
    representation: (_props: unknown, children: Array<InferredElement>) =>
      `        <div className={css({ display: 'flex', flexDirection: 'column', gap: '4' })}>
${indentChildren(children)}
        </div>`,
  },
  reference: {
    component: (props: InferredElementProps) => (
      <RecordField source={inferredProp(props, 'source')}>
        <ReferenceField
          source={inferredProp(props, 'source')}
          reference={inferredProp(props, 'reference')}
        />
      </RecordField>
    ),
    representation: (props: InferredElementProps) =>
      `<RecordField source="${inferredProp(props, 'source')}">
                <ReferenceField source="${inferredProp(props, 'source')}" reference="${inferredProp(props, 'reference')}" />
            </RecordField>`,
  },
  array: {
    component: (props: InferredElementProps) => (
      <RecordField source={inferredProp(props, 'source')}>
        <ArrayField source={inferredProp(props, 'source')}>
          <SingleFieldList>
            <BadgeField source={firstChildSource(props.children)} />
          </SingleFieldList>
        </ArrayField>
      </RecordField>
    ),
    representation: (
      props: InferredElementProps,
      children: Array<InferredElement>
    ) =>
      `<RecordField source="${inferredProp(props, 'source')}">
                <ArrayField source="${inferredProp(props, 'source')}">
                    <SingleFieldList>
                        <BadgeField source="${firstInferredSource(children)}" />
                    </SingleFieldList>
                </ArrayField>
            </RecordField>`,
  },
  referenceArray: {
    component: (props: InferredElementProps) => (
      <RecordField source={inferredProp(props, 'source')}>
        <ReferenceArrayField
          source={inferredProp(props, 'source')}
          reference={inferredProp(props, 'reference')}
        />
      </RecordField>
    ),
    representation: (props: InferredElementProps) =>
      `<RecordField source="${inferredProp(props, 'source')}">
                <ReferenceArrayField source="${inferredProp(props, 'source')}" reference="${inferredProp(props, 'reference')}" />
            </RecordField>`,
  },
  boolean: {
    component: (props: InferredElementProps) => (
      <GuessedBooleanField source={inferredProp(props, 'source')} />
    ),
    representation: (props: InferredElementProps) =>
      `<RecordField source="${inferredProp(props, 'source')}" render={(record) => (record['${inferredProp(props, 'source')}'] ? 'Yes' : 'No')} />`,
  },
  date: {
    component: (props: InferredElementProps) => (
      <RecordField source={inferredProp(props, 'source')}>
        <DateField source={inferredProp(props, 'source')} />
      </RecordField>
    ),
    representation: (props: InferredElementProps) =>
      `<RecordField source="${inferredProp(props, 'source')}">
                <DateField source="${inferredProp(props, 'source')}" />
            </RecordField>`,
  },
  number: {
    component: (props: InferredElementProps) => (
      <RecordField source={inferredProp(props, 'source')}>
        <NumberField source={inferredProp(props, 'source')} />
      </RecordField>
    ),
    representation: (props: InferredElementProps) =>
      `<RecordField source="${inferredProp(props, 'source')}">
                <NumberField source="${inferredProp(props, 'source')}" />
            </RecordField>`,
  },
  string: {
    component: (props: InferredElementProps) => (
      <RecordField source={inferredProp(props, 'source')} />
    ),
    representation: (props: InferredElementProps) =>
      `<RecordField source="${inferredProp(props, 'source')}" />`,
  },
} satisfies InferredTypeMap;

function ShowViewGuesser({
  enableLog = isDevelopment,
  ...rest
}: ShowGuesserProps) {
  const record: unknown = useShowContext().record;
  const child = useGuessedElement({
    view: 'Show',
    records: isNil(record) ? undefined : [record],
    types: showFieldTypes,
    root: 'show',
    enableLog,
    extraImports: ["import { css } from 'park-ui-admin-kit/css';"],
  });
  return <ShowView {...rest}>{child}</ShowView>;
}

/**
 * A show page that guesses its fields from the record.
 *
 * Inspects the record to infer the field types, and logs the code of the guessed show view to the console in
 * development. Useful for rapid prototyping.
 *
 * @example
 * <Admin dataProvider={dataProvider}>
 *   <Resource name="posts" show={ShowGuesser} />
 * </Admin>
 */
export function ShowGuesser(props: ShowGuesserProps) {
  return (
    <ShowBase>
      <ShowViewGuesser {...props} />
    </ShowBase>
  );
}

interface ShowGuesserProps extends Omit<ShowViewProps, 'children'> {
  enableLog?: boolean;
}
