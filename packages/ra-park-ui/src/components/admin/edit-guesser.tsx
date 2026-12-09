// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { isNil } from 'es-toolkit';
import {
  EditBase,
  type InferredElement,
  type InferredTypeMap,
  useEditContext,
} from 'ra-core';
import { Children, isValidElement } from 'react';
import {
  indentChildren,
  type InferredElementProps,
  inferredProp,
  isDevelopment,
  useGuessedElement,
} from '../../lib/useGuessedElement';
import { ArrayInput } from './array-input';
import { AutocompleteInput } from './autocomplete-input';
import { BooleanInput } from './boolean-input';
import { EditView, type EditViewProps } from './edit';
import { NumberInput } from './number-input';
import { ReferenceArrayInput } from './reference-array-input';
import { ReferenceInput } from './reference-input';
import { SimpleForm } from './simple-form';
import { SimpleFormIterator } from './simple-form-iterator';
import { TextInput } from './text-input';

const editFieldTypes = {
  form: {
    component: ({ children }: InferredElementProps) => (
      <SimpleForm>{children}</SimpleForm>
    ),
    representation: (_props: unknown, children: Array<InferredElement>) =>
      `        <SimpleForm>
${indentChildren(children)}
        </SimpleForm>`,
  },
  reference: {
    component: (props: InferredElementProps) => (
      <ReferenceInput
        source={inferredProp(props, 'source')}
        reference={inferredProp(props, 'reference')}
      >
        <AutocompleteInput />
      </ReferenceInput>
    ),
    representation: (props: InferredElementProps) =>
      `<ReferenceInput source="${inferredProp(props, 'source')}" reference="${inferredProp(props, 'reference')}">
                <AutocompleteInput />
            </ReferenceInput>`,
  },
  array: {
    component: (props: InferredElementProps) => (
      <ArrayInput source={inferredProp(props, 'source')}>
        <SimpleFormIterator inline>
          {Children.toArray(props.children).filter(isValidElement)}
        </SimpleFormIterator>
      </ArrayInput>
    ),
    representation: (
      props: InferredElementProps,
      children: Array<InferredElement>
    ) =>
      `<ArrayInput source="${inferredProp(props, 'source')}">
                <SimpleFormIterator inline>
${indentChildren(children, 20)}
                </SimpleFormIterator>
            </ArrayInput>`,
  },
  referenceArray: {
    component: (props: InferredElementProps) => (
      <ReferenceArrayInput
        source={inferredProp(props, 'source')}
        reference={inferredProp(props, 'reference')}
      />
    ),
    representation: (props: InferredElementProps) =>
      `<ReferenceArrayInput source="${inferredProp(props, 'source')}" reference="${inferredProp(props, 'reference')}" />`,
  },
  boolean: {
    component: (props: InferredElementProps) => (
      <BooleanInput source={inferredProp(props, 'source')} />
    ),
    representation: (props: InferredElementProps) =>
      `<BooleanInput source="${inferredProp(props, 'source')}" />`,
  },
  // Without this entry ra-core infers numeric ids as `number`, and an id would get a number input.
  id: {
    component: (props: InferredElementProps) => (
      <TextInput source={inferredProp(props, 'source')} />
    ),
    representation: (props: InferredElementProps) =>
      `<TextInput source="${inferredProp(props, 'source')}" />`,
  },
  number: {
    component: (props: InferredElementProps) => (
      <NumberInput source={inferredProp(props, 'source')} />
    ),
    representation: (props: InferredElementProps) =>
      `<NumberInput source="${inferredProp(props, 'source')}" />`,
  },
  string: {
    component: (props: InferredElementProps) => (
      <TextInput source={inferredProp(props, 'source')} />
    ),
    representation: (props: InferredElementProps) =>
      `<TextInput source="${inferredProp(props, 'source')}" />`,
  },
} satisfies InferredTypeMap;

function EditViewGuesser({
  enableLog = isDevelopment,
  ...rest
}: EditGuesserProps) {
  const record: unknown = useEditContext().record;
  const child = useGuessedElement({
    view: 'Edit',
    records: isNil(record) ? undefined : [record],
    types: editFieldTypes,
    root: 'form',
    enableLog,
  });
  return <EditView {...rest}>{child}</EditView>;
}

/**
 * An edit page that guesses its form inputs from the record.
 *
 * Inspects the record to infer the field types, and logs the code of the guessed edit view to the console in
 * development. Useful for rapid prototyping.
 *
 * @example
 * <Admin dataProvider={dataProvider}>
 *   <Resource name="customers" edit={EditGuesser} />
 * </Admin>
 */
export function EditGuesser(props: EditGuesserProps) {
  return (
    <EditBase>
      <EditViewGuesser {...props} />
    </EditBase>
  );
}

interface EditGuesserProps extends Omit<EditViewProps, 'children'> {
  enableLog?: boolean;
}
