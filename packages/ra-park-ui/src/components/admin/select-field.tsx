// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-explicit-any -- record shapes are app-defined, as in ra-core's own field types */
import { type ChoicesProps, useChoices, useFieldValue } from 'ra-core';
import type { HTMLAttributes } from 'react';
import { FieldEmpty } from '../../lib/FieldEmpty';
import type { FieldProps } from '../../lib/field.type';
import { genericMemo } from '../../lib/genericMemo';

function SelectFieldImpl<
  RecordType extends Record<string, any> = Record<string, any>,
>(props: SelectFieldProps<RecordType>) {
  const {
    className,
    empty,
    choices,
    defaultValue,
    source,
    record,
    optionValue = 'id',
    optionText = 'name',
    translateChoice = true,
    ...rest
  } = props;
  const value: unknown = useFieldValue({ defaultValue, source, record });
  const { getChoiceText, getChoiceValue } = useChoices({
    optionText,
    optionValue,
    translateChoice,
  });

  const choice: unknown = choices?.find(
    (candidate: unknown) => getChoiceValue(candidate) === value
  );

  return choice === undefined ? (
    <FieldEmpty empty={empty} className={className} {...rest} />
  ) : (
    <span className={className} {...rest}>
      {getChoiceText(choice)}
    </span>
  );
}

SelectFieldImpl.displayName = 'SelectFieldImpl';

/**
 * Displays a value from an enumeration by mapping it to a human-readable label.
 *
 * Supports custom optionText and optionValue properties, and automatic translation of choice labels.
 * To be used with RecordField or DataTable.Col components, or anywhere a RecordContext is available.
 *
 * @example
 * const choices = [{ id: 'M', name: 'Male' }, { id: 'F', name: 'Female' }];
 * <SelectField source="gender" choices={choices} />
 *
 * The current choice is translated by default, so you can use translation identifiers as choices.
 * Set `translateChoice={false}` to show them as they are (`<ReferenceField>` does so by default).
 */
export const SelectField = genericMemo(SelectFieldImpl);

export interface SelectFieldProps<
  RecordType extends Record<string, any> = Record<string, any>,
>
  extends
    Omit<ChoicesProps, 'disableValue' | 'createValue' | 'createHintValue'>,
    FieldProps<RecordType>,
    HTMLAttributes<HTMLSpanElement> {}
