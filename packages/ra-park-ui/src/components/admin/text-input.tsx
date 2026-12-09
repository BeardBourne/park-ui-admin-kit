// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- ra-core's useInput returns an any-typed field */
import {
  FieldTitle,
  type InputProps,
  useInput,
  useResourceContext,
} from 'ra-core';
import type { ComponentProps } from 'react';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { FormControl, FormError, FormField, FormLabel } from './form';
import { InputHelperText } from './input-helper-text';

export type TextInputProps = InputProps & {
  multiline?: boolean;
  inputClassName?: string;
} & Omit<ComponentProps<'textarea'>, 'color' | 'size'> &
  Omit<ComponentProps<'input'>, 'color' | 'size'>;

export function TextInput(props: TextInputProps) {
  const resource = useResourceContext(props);
  const {
    label,
    source,
    multiline,
    className,
    inputClassName,
    validate: _validate,
    format: _format,
    parse: _parse,
    defaultValue: _defaultValue,
    helperText: _helperText,
    alwaysOn: _alwaysOn,
    isRequired: _isRequired,
    resource: _resource,
    ...rest
  } = props;
  const { id, field, isRequired } = useInput(props);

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
        {multiline ? (
          <Textarea {...rest} {...field} className={inputClassName} />
        ) : (
          <Input {...rest} {...field} className={inputClassName} />
        )}
      </FormControl>
      <InputHelperText helperText={props.helperText} />
      <FormError />
    </FormField>
  );
}
