// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- ra-core's useInput returns an any-typed field */
import { css } from 'park-ui-admin-kit/css';
import {
  FieldTitle,
  type InputProps,
  useInput,
  useResourceContext,
  useTranslate,
} from 'ra-core';
import * as TagsInput from '../ui/tags-input';
import { FormError, FormField, FormLabel } from './form';
import { InputHelperText } from './input-helper-text';

export type TextArrayInputProps = InputProps & {
  className?: string;
  placeholder?: string;
};

const emptyArray: Array<string> = [];

// Room above and below the tags, as in AutocompleteArrayInput: without it they touch the border on a second line.
const control = css({ py: '1' });

/**
 * Form input for editing an array of strings, like tags or email addresses.
 *
 * Renders Ark UI's TagsInput: values are displayed as removable tags. Users type text and press Enter to add items;
 * Backspace on the empty input selects the last item, and a second Backspace removes it.
 *
 * @example
 * <TextArrayInput source="tags" />
 * <TextArrayInput source="emails" placeholder="Add an email..." />
 */
export function TextArrayInput(props: TextArrayInputProps) {
  const {
    className,
    defaultValue,
    disabled,
    format,
    helperText,
    label,
    name,
    onBlur,
    onChange,
    parse,
    placeholder,
    readOnly,
    source,
    validate,
  } = props;
  const resource = useResourceContext(props);
  const { id, field, isRequired } = useInput({
    defaultValue,
    format: format ?? ((value: unknown) => value ?? emptyArray),
    name,
    onBlur,
    onChange,
    parse,
    source,
    validate,
  });
  const translate = useTranslate();
  const values: Array<string> = field.value ?? emptyArray;

  return (
    <FormField id={id} className={className} name={field.name}>
      {label !== false && (
        <FormLabel>
          <FieldTitle
            label={label}
            source={source}
            resource={resource}
            isRequired={isRequired}
          />
        </FormLabel>
      )}
      <TagsInput.Root
        value={values}
        onValueChange={(details) => field.onChange(details.value)}
        validate={(details) => details.inputValue.trim() !== ''}
        blurBehavior="add"
        allowDuplicates
        // The field's label points at the visible input, not at the hidden one holding the joined value.
        ids={{ input: id, hiddenInput: `${id}-hidden` }}
        translations={{
          deleteTagTriggerLabel: () =>
            translate('ra.action.remove', { _: 'Remove' }),
        }}
        disabled={disabled}
        readOnly={readOnly}
      >
        <TagsInput.Control className={control}>
          <TagsInput.Items />
          <TagsInput.Input
            placeholder={values.length === 0 ? placeholder : undefined}
            onBlur={() => field.onBlur()}
          />
        </TagsInput.Control>
        <TagsInput.HiddenInput />
      </TagsInput.Root>
      <InputHelperText helperText={helperText} />
      <FormError />
    </FormField>
  );
}
