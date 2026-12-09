// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- ra-core's useInput returns an any-typed field */
import { isNil } from 'es-toolkit';
import {
  FieldTitle,
  type InputProps,
  useInput,
  useResourceContext,
} from 'ra-core';
import {
  type ChangeEvent,
  type ComponentProps,
  type FocusEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Input } from '../ui/input';
import { FormControl, FormError, FormField, FormLabel } from './form';
import { InputHelperText } from './input-helper-text';

const convertStringToNumber = (value?: string | null) => {
  if (isNil(value) || value === '') {
    return null;
  }
  const float = Number(value);
  return Number.isNaN(float) ? 0 : float;
};

export function NumberInput(props: NumberInputProps) {
  const {
    label,
    source,
    className,
    resource: resourceProp,
    validate: _validate,
    format: _format,
    parse = convertStringToNumber,
    defaultValue: _defaultValue,
    helperText: _helperText,
    alwaysOn: _alwaysOn,
    isRequired: _isRequired,
    onFocus,
    ...rest
  } = props;
  const resource = useResourceContext({ resource: resourceProp });
  const { id, field, isRequired } = useInput(props);
  const [value, setValue] = useState<string>(field.value?.toString() ?? '');
  const hasFocus = useRef(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value);
    field.onChange(parse(event.target.value) ?? 0);
  };

  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    onFocus?.(event);
    hasFocus.current = true;
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    field.onBlur(event);
    hasFocus.current = false;
    setValue(field.value?.toString() ?? '');
  };

  useEffect(() => {
    if (!hasFocus.current) {
      setValue(field.value?.toString() ?? '');
    }
  }, [field.value]);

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
      <FormControl>
        <Input
          {...rest}
          {...field}
          type="number"
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
      </FormControl>
      <InputHelperText helperText={props.helperText} />
      <FormError />
    </FormField>
  );
}

export interface NumberInputProps
  extends
    InputProps,
    Omit<
      ComponentProps<'input'>,
      'defaultValue' | 'onBlur' | 'onChange' | 'type' | 'color' | 'size'
    > {
  parse?: (value: string) => number | null;
}
