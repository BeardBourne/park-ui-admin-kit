// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- ra-core's useInput returns an any-typed field */
import { css } from 'park-ui-admin-kit/css';
import { FieldTitle, useInput } from 'ra-core';
import type { FocusEvent, ReactNode } from 'react';
import * as Switch from '../ui/switch';
import { FormError, FormField, FormLabel } from './form';
import { InputHelperText } from './input-helper-text';

const row = css({ alignItems: 'center', display: 'flex', gap: '2' });

export function BooleanInput(props: BooleanInputProps) {
  const {
    className,
    defaultValue = false,
    format,
    label,
    helperText,
    onBlur,
    onChange,
    onFocus,
    readOnly,
    disabled,
    parse,
    resource,
    source,
    validate,
  } = props;
  const { id, field, isRequired } = useInput({
    defaultValue,
    format,
    parse,
    resource,
    source,
    onBlur,
    onChange,
    type: 'checkbox',
    validate,
    disabled,
    readOnly,
  });

  return (
    <FormField className={className} id={id} name={field.name}>
      <div className={row}>
        <Switch.Root
          checked={Boolean(field.value)}
          disabled={disabled === true || readOnly === true}
          onCheckedChange={(details) => {
            field.onChange(details.checked);
            // Ensure field is considered as touched
            field.onBlur();
          }}
        >
          <Switch.HiddenInput id={id} onFocus={onFocus} />
          <Switch.Control />
        </Switch.Root>
        <FormLabel htmlFor={id}>
          <FieldTitle
            label={label}
            source={source}
            resource={resource}
            isRequired={isRequired}
          />
        </FormLabel>
      </div>
      <InputHelperText helperText={helperText} />
      <FormError />
    </FormField>
  );
}

export interface BooleanInputProps {
  className?: string;
  defaultValue?: boolean;
  format?: (value: unknown) => unknown;
  helperText?: ReactNode;
  label?: ReactNode;
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  onChange?: (value: unknown) => void;
  onFocus?: (event: FocusEvent<HTMLInputElement>) => void;
  readOnly?: boolean;
  disabled?: boolean;
  parse?: (value: unknown) => unknown;
  resource?: string;
  source: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- ra-core's Validator type is not exported in a form usable here
  validate?: any;
}
