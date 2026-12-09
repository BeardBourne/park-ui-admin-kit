// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import {
  ChoicesContextProvider,
  type InputProps,
  ResourceContextProvider,
  type UseReferenceArrayInputParams,
  useReferenceArrayInputController,
} from 'ra-core';
import { Children, type ReactElement } from 'react';
import { AutocompleteArrayInput } from './autocomplete-array-input';

const defaultChildren = <AutocompleteArrayInput />;
const defaultFilter = {};

/**
 * Form input for editing arrays of foreign key relationships with autocompletion.
 *
 * Fetches related records from a reference resource and displays them in a searchable multi-select (an
 * `<AutocompleteArrayInput>` unless you pass another choices input as child).
 *
 * @example
 * <ReferenceArrayInput source="tag_ids" reference="tags" />
 */
export function ReferenceArrayInput(props: ReferenceArrayInputProps) {
  const {
    children = defaultChildren,
    reference,
    sort,
    filter = defaultFilter,
  } = props;
  if (Children.count(children) !== 1) {
    throw new Error(
      '<ReferenceArrayInput> only accepts a single child (like <AutocompleteArrayInput>)'
    );
  }

  const controllerProps = useReferenceArrayInputController({
    ...props,
    sort,
    filter,
  });

  return (
    <ResourceContextProvider value={reference}>
      <ChoicesContextProvider value={controllerProps}>
        {children}
      </ChoicesContextProvider>
    </ResourceContextProvider>
  );
}

export interface ReferenceArrayInputProps
  extends InputProps, UseReferenceArrayInputParams {
  children?: ReactElement;
}
