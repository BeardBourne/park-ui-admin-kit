// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- ra-core's useInput returns an any-typed field */
import { css, cx } from 'park-ui-admin-kit/css';
import { isNil } from 'es-toolkit';
import {
  FieldTitle,
  type InputProps,
  sanitizeInputRestProps,
  type UseInputValue,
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
import { FormError, FormField, FormLabel } from './form';
import { InputHelperText } from './input-helper-text';

/** @package */
export const nativePickerInput = css({
  colorScheme: { base: 'light', _dark: 'dark' },
  '&::-webkit-calendar-picker-indicator': { cursor: 'pointer', opacity: '1' },
});

/**
 * State shared by `DateInput` and `DateTimeInput`. The native input is not really controlled, so users can start
 * entering a date, go to another input and come back to complete it: it gets the form value as `defaultValue`, and is
 * remounted (new `key`) whenever the form value changes from outside, e.g. by react-hook-form's reset or setValue.
 *
 * @package
 */
export function useNativeDateInput({
  field,
  onChange,
  onFocus,
  isValid,
}: {
  field: UseInputValue['field'];
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  onFocus?: (event: FocusEvent<HTMLInputElement>) => void;
  isValid: (input: HTMLInputElement) => boolean;
}) {
  const localInputRef = useRef<HTMLInputElement | null>(null);
  const [mounted, setMounted] = useState({ key: 1, value: field.value });
  // Whether the last change of the form value was made by the input itself
  const wasLastChangedByInput = useRef(false);

  useEffect(() => {
    if (wasLastChangedByInput.current) {
      wasLastChangedByInput.current = false;
      return;
    }
    const inputValue = localInputRef.current?.value;
    const hasNewValueFromForm =
      inputValue !== field.value && !(inputValue === '' && isNil(field.value));
    if (hasNewValueFromForm) {
      setMounted((previous) => ({ key: previous.key + 1, value: field.value }));
    }
  }, [field.value]);

  return {
    inputKey: mounted.key,
    initialValue: mounted.value,
    ref: (node: HTMLInputElement | null) => {
      field.ref(node);
      localInputRef.current = node;
    },
    // Update react-hook-form's value when the input holds a valid date. Some browsers report an incomplete date as
    // empty, so an empty value is only committed on blur.
    handleChange: (event: ChangeEvent<HTMLInputElement>) => {
      onChange?.(event);
      if (event.target.value !== '' && isValid(event.target)) {
        field.onChange(event.target.value);
        wasLastChangedByInput.current = true;
      }
    },
    handleFocus: (event: FocusEvent<HTMLInputElement>) => onFocus?.(event),
    // To ensure users can clear the input, its value is committed on blur
    handleBlur: () => {
      const input = localInputRef.current;
      if (input === null) {
        return;
      }
      if (isValid(input) && field.value !== input.value) {
        field.onChange(input.value);
      }
      field.onBlur();
    },
  };
}

/**
 * Convert Date object to String, using the local timezone
 *
 * @returns A standardized date (yyyy-MM-dd), to be passed to an <input type="date" />
 */
const convertDateToString = (value: Date) =>
  Number.isNaN(value.getDate())
    ? ''
    : [
        value.getFullYear().toString(),
        (value.getMonth() + 1).toString().padStart(2, '0'),
        value.getDate().toString().padStart(2, '0'),
      ].join('-');

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Convert a form state value (a "YYYY-MM-DD" string, another date string, a Date, a timestamp or empty) to a
 * "YYYY-MM-DD" string for the `<input type="date">`.
 *
 * Values other than bare date strings go through the JS Date object, which MAY CHANGE THE DATE depending on the browser
 * timezone (e.g. "09/11/2021" may become "2021-09-10" in Honolulu). Provide your own `format` if that's not what you want.
 */
const defaultFormat = (value: string | Date | number | null | undefined) =>
  isNil(value) || value === ''
    ? null
    : value instanceof Date
      ? convertDateToString(value)
      : typeof value === 'string' && dateRegex.test(value)
        ? value
        : convertDateToString(new Date(value));

/**
 * Date picker input for editing date values in "YYYY-MM-DD" format.
 *
 * Renders a native browser date picker (appearance varies by browser). Automatically handles date parsing from ISO
 * strings, Date objects, or timestamps. If you want the returned value to be a Date, pass a custom `parse`.
 *
 * @example
 * <DateInput source="published_at" />
 * <DateInput source="published_at" parse={(value) => new Date(value)} />
 */
export function DateInput(props: DateInputProps) {
  const {
    className,
    inputClassName,
    defaultValue,
    format = defaultFormat,
    label,
    source,
    helperText,
    onChange,
    onFocus,
    validate,
    disabled,
    readOnly,
    ...rest
  } = props;

  const resource = useResourceContext(props);
  const { field, id, isRequired } = useInput({
    defaultValue,
    source,
    validate,
    disabled,
    readOnly,
    format,
    ...rest,
  });
  const nativeInput = useNativeDateInput({
    field,
    onChange,
    onFocus,
    isValid: (input) =>
      input.value === '' ||
      (input.valueAsDate !== null &&
        !Number.isNaN(new Date(input.valueAsDate).getTime())),
  });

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
      <Input
        {...sanitizeInputRestProps(rest)}
        ref={nativeInput.ref}
        defaultValue={format(nativeInput.initialValue) ?? ''}
        key={nativeInput.inputKey}
        type="date"
        onChange={nativeInput.handleChange}
        onFocus={nativeInput.handleFocus}
        onBlur={nativeInput.handleBlur}
        className={cx(
          'ra-input',
          `ra-input-${source}`,
          nativePickerInput,
          inputClassName
        )}
        disabled={disabled === true || readOnly === true}
        readOnly={readOnly}
      />
      <InputHelperText helperText={helperText} />
      <FormError />
    </FormField>
  );
}

export type DateInputProps = InputProps & { inputClassName?: string } & Omit<
    ComponentProps<'input'>,
    'label' | 'defaultValue' | 'color' | 'size'
  >;
