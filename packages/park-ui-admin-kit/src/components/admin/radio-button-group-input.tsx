// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/strict-boolean-expressions, @typescript-eslint/no-unnecessary-condition -- ra-core props and contexts are loosely typed (any), so runtime guards are needed */
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- ra-core hooks and contexts are typed any */
import { css } from 'park-ui-admin-kit/css';
import { isNil } from 'es-toolkit';
import {
  type ChoicesProps,
  FieldTitle,
  type InputProps,
  useChoices,
  useChoicesContext,
  useInput,
} from 'ra-core';
import type { ComponentProps } from 'react';
import * as RadioGroup from '../ui/radio-group';
import { Skeleton } from '../ui/skeleton';
import { FormError, FormField, FormLabel } from './form';
import { InputHelperText } from './input-helper-text';

const skeleton = css({ h: '9', width: 'full' });
const horizontal = css({ flexDirection: 'row', flexWrap: 'wrap', gap: '4' });
const vertical = css({ flexDirection: 'column', gap: '2' });

/**
 * Single-select input rendered as a list of radio buttons, arranged vertically or horizontally.
 *
 * Use it for a small set of options (2-5) that users should see all at once. For longer lists, prefer
 * `<SelectInput>`. Set `row` for a horizontal layout.
 *
 * @example
 * <RadioButtonGroupInput
 *   source="category"
 *   choices={[
 *     { id: 'tech', name: 'Tech' },
 *     { id: 'lifestyle', name: 'Lifestyle' },
 *   ]}
 * />
 */
export function RadioButtonGroupInput(inProps: RadioButtonGroupInputProps) {
  const {
    choices: choicesProp,
    isFetching: isFetchingProp,
    isLoading: isLoadingProp,
    isPending: isPendingProp,
    resource: resourceProp,
    source: sourceProp,

    format,
    onBlur,
    onChange,
    parse,
    validate,
    disabled,
    readOnly,

    optionText,
    optionValue = 'id',
    translateChoice,
    disableValue = 'disabled',

    className,
    helperText,
    label,
    row,
    ...rest
  } = inProps;

  const {
    allChoices,
    isPending,
    error: fetchError,
    resource,
    source,
  } = useChoicesContext({
    choices: choicesProp,
    isFetching: isFetchingProp,
    isLoading: isLoadingProp,
    isPending: isPendingProp,
    resource: resourceProp,
    source: sourceProp,
  });

  if (source === undefined) {
    throw new Error(
      `If you're not wrapping the RadioButtonGroupInput inside a ReferenceArrayInput, you must provide the source prop`
    );
  }

  if (!isPending && !fetchError && allChoices === undefined) {
    throw new Error(
      `If you're not wrapping the RadioButtonGroupInput inside a ReferenceArrayInput, you must provide the choices prop`
    );
  }

  const { id, field, isRequired } = useInput({
    format,
    onBlur,
    onChange,
    parse,
    resource,
    source,
    validate,
    disabled,
    readOnly,
    ...rest,
  });

  const { getChoiceText, getChoiceValue, getDisableValue } = useChoices({
    optionText,
    optionValue,
    translateChoice,
    disableValue,
  });

  if (isPending) {
    return <Skeleton className={skeleton} />;
  }

  const labelId = `${id}-label`;
  const isDisabled = disabled === true || readOnly === true;

  return (
    <FormField id={id} className={className} name={field.name}>
      {label !== false && (
        <FormLabel id={labelId}>
          <FieldTitle
            label={label}
            source={source}
            resource={resource}
            isRequired={isRequired}
          />
        </FormLabel>
      )}
      <RadioGroup.Root
        aria-labelledby={label === false ? undefined : labelId}
        name={field.name}
        // Ark's radio values are strings; the form keeps the choice's own value (e.g. a number id).
        value={isNil(field.value) ? '' : String(field.value)}
        onValueChange={(details) => {
          const choice = allChoices?.find(
            (candidate) => String(getChoiceValue(candidate)) === details.value
          );
          field.onChange(
            choice === undefined ? details.value : getChoiceValue(choice)
          );
        }}
        disabled={isDisabled}
        size="sm"
        className={row ? horizontal : vertical}
      >
        {allChoices?.map((choice) => {
          const value = String(getChoiceValue(choice));
          return (
            <RadioGroup.Item
              key={value}
              value={value}
              disabled={isDisabled || Boolean(getDisableValue(choice))}
            >
              <RadioGroup.ItemHiddenInput onBlur={field.onBlur} />
              <RadioGroup.ItemControl />
              <RadioGroup.ItemText>{getChoiceText(choice)}</RadioGroup.ItemText>
            </RadioGroup.Item>
          );
        })}
      </RadioGroup.Root>
      <InputHelperText helperText={helperText} />
      <FormError />
    </FormField>
  );
}

export interface RadioButtonGroupInputProps
  extends
    Partial<InputProps>,
    ChoicesProps,
    Omit<
      ComponentProps<typeof RadioGroup.Root>,
      'className' | 'defaultValue' | 'onBlur' | 'onChange' | 'type'
    > {
  className?: string;
  row?: boolean;
}
