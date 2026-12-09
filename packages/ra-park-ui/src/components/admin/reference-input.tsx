// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { ReferenceInputBase, type ReferenceInputBaseProps } from 'ra-core';
import { AutocompleteInput } from './autocomplete-input';

const defaultChildren = <AutocompleteInput />;

/**
 * Form input for editing foreign key relationships with autocompletion.
 *
 * Fetches related records from a reference resource and displays them in a searchable dropdown (an
 * `<AutocompleteInput>` unless you pass another choices input as child).
 *
 * @example
 * <ReferenceInput source="company_id" reference="companies" />
 */
export function ReferenceInput(props: ReferenceInputProps) {
  const { children = defaultChildren, ...rest } = props;

  if ('validate' in props) {
    throw new Error(
      '<ReferenceInput> does not accept a validate prop. Set the validate prop on the child instead.'
    );
  }

  return <ReferenceInputBase {...rest}>{children}</ReferenceInputBase>;
}

export interface ReferenceInputProps extends ReferenceInputBaseProps {
  /**
   * Call validate on the child component instead
   */
  validate?: never;
}
