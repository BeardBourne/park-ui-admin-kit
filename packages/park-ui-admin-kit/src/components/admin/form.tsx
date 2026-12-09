// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- ra-core's SaveContext is typed with any */
import { css, cx } from 'park-ui-admin-kit/css';
import type { UseMutationOptions } from '@tanstack/react-query';
import { isNil } from 'es-toolkit';
import { Loader2, Save } from 'lucide-react';
import {
  type CreateParams,
  type RaRecord,
  setSubmissionErrors,
  type TransformData,
  type UpdateParams,
  useRecordFromLocation,
  useSaveContext,
  useTranslate,
  ValidationError,
  warning,
} from 'ra-core';
import {
  type ComponentProps,
  cloneElement,
  createContext,
  isValidElement,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
  useContext,
} from 'react';
import {
  type FieldError,
  FormProvider,
  get,
  useFormContext,
  useFormState,
} from 'react-hook-form';
import { Button, type ButtonProps } from '../ui/button';
import * as Field from '../ui/field';

const Form = FormProvider;

type FormItemContextValue = { id: string; name: string };

const FormItemContext = createContext<FormItemContextValue | undefined>(
  undefined
);

const disabledSave = css({ cursor: 'not-allowed' });

const spin = css({ animation: 'spin' });

type FormItemProps = Omit<ComponentProps<typeof Field.Root>, 'id'> & {
  id: string;
  name: string;
};

const useFormField = () => {
  // Reads react-hook-form's formState proxy during render, as SaveButton does: see the note there.
  'use no memo';
  const item = useContext(FormItemContext);
  if (!item) {
    throw new Error('useFormField should be used within <FormField>');
  }
  // Subscribes to this field's errors only. Reading the form's whole field state (`getFieldState`) also subscribes to
  // validation progress, which react-hook-form reports synchronously while a newly added field registers during render
  // (filters added to ra-core's FilterLiveForm), so React warns about a setState in another component's render.
  const { errors } = useFormState({ name: item.name, exact: true });
  const error: FieldError | undefined = get(errors, item.name);
  return { formItemId: item.id, error, invalid: error !== undefined };
};

function FormFieldRoot({ id, name: _name, ...props }: FormItemProps) {
  const { invalid } = useFormField();
  return (
    <Field.Root
      data-slot="form-item"
      ids={{ control: id }}
      invalid={invalid}
      {...props}
    />
  );
}

/** One input with its label, helper text and error: Park UI's `Field`, invalid while react-hook-form says so. */
function FormField({ id, name, ...props }: FormItemProps) {
  return (
    <FormItemContext.Provider value={{ id, name }}>
      <FormFieldRoot id={id} name={name} {...props} />
    </FormItemContext.Provider>
  );
}

function FormLabel(props: ComponentProps<typeof Field.Label>) {
  return <Field.Label data-slot="form-label" {...props} />;
}

/**
 * Gives a control that is not one of Ark's field parts the field's id. Ark's `Field.Input` and `Field.Textarea` (this
 * kit's `Input` and `Textarea`) wire their id and aria attributes from the field themselves.
 */
function FormControl({
  children,
}: {
  children: ReactElement<Record<string, unknown>>;
}) {
  const { formItemId } = useFormField();
  return isValidElement(children)
    ? cloneElement(children, { 'data-slot': 'form-control', id: formItemId })
    : children;
}

function FormDescription(props: ComponentProps<typeof Field.HelperText>) {
  return <Field.HelperText data-slot="form-description" {...props} />;
}

function FormError(props: ComponentProps<typeof Field.ErrorText>) {
  const { error } = useFormField();
  const err = error?.root?.message ?? error?.message;
  return err === undefined || err === '' ? null : (
    <Field.ErrorText data-slot="form-message" {...props}>
      <ValidationError error={err} />
    </Field.ErrorText>
  );
}

const defaultIcon = <Save />;

function SaveButton<RecordType extends RaRecord = RaRecord>(
  props: SaveButtonProps<RecordType>
) {
  // react-hook-form's `useFormState` subscribes to the fields read during render; React Compiler's memoization
  // (on in apps that compile this source) skips those reads, so the button never sees the form turn dirty.
  'use no memo';
  const {
    className,
    icon = defaultIcon,
    label = 'ra.action.save',
    onClick,
    mutationOptions,
    disabled: disabledProp,
    type = 'submit',
    transform,
    variant = 'solid',
    alwaysEnable = false,
    ...rest
  } = props;
  const translate = useTranslate();
  const form = useFormContext();
  const saveContext = useSaveContext();
  const { dirtyFields, isValidating, isSubmitting } = useFormState();
  // useFormState().isDirty might differ from useFormState().dirtyFields (https://github.com/react-hook-form/react-hook-form/issues/4740)
  const isDirty = Object.keys(dirtyFields).length > 0;
  const recordFromLocation = useRecordFromLocation();
  const disabled = alwaysEnable
    ? false
    : (disabledProp ?? false) ||
      (!isDirty && isNil(recordFromLocation)) ||
      isValidating ||
      isSubmitting;

  const hasSubmitIncompatibleProps =
    Boolean(mutationOptions?.onSuccess) ||
    Boolean(mutationOptions?.onError) ||
    transform !== undefined;
  warning(
    type === 'submit' && hasSubmitIncompatibleProps,
    'Cannot use <SaveButton mutationOptions> props on a button of type "submit". To override the default mutation options on a particular save button, set the <SaveButton type="button"> prop, or set mutationOptions in the main view component (<Create> or <Edit>).'
  );

  const handleSubmit = async (values: Record<string, unknown>) => {
    const errors = await saveContext.save?.(values, {
      ...mutationOptions,
      transform,
    });
    if (!isNil(errors)) {
      setSubmissionErrors(errors, form.setError);
    }
  };

  const handleClick: MouseEventHandler<HTMLButtonElement> = async (event) => {
    onClick?.(event);
    if (event.defaultPrevented || type !== 'button') {
      return;
    }
    // this button doesn't submit the form, so it doesn't trigger useIsFormInvalid in <FormContent>
    // therefore we need to check for errors manually
    event.stopPropagation();
    await form.handleSubmit(handleSubmit)(event);
  };

  const displayedLabel = label && translate(label, { _: label });

  return (
    <Button
      variant={variant}
      type={type}
      disabled={disabled}
      onClick={handleClick}
      className={cx(disabled ? disabledSave : undefined, className)}
      {...rest}
    >
      {isSubmitting ? <Loader2 className={spin} /> : icon}
      {displayedLabel}
    </Button>
  );
}

interface Props<
  RecordType extends RaRecord = RaRecord,
  MutationOptionsError = unknown,
> {
  className?: string;
  disabled?: boolean;
  icon?: ReactNode;
  label?: string;
  mutationOptions?: UseMutationOptions<
    RecordType,
    MutationOptionsError,
    CreateParams<RecordType> | UpdateParams<RecordType>
  >;
  transform?: TransformData;
  variant?: ButtonProps['variant'];
}

export type SaveButtonProps<RecordType extends RaRecord = RaRecord> =
  Props<RecordType> &
    Omit<ComponentProps<'button'>, 'color'> & { alwaysEnable?: boolean };

export {
  useFormField,
  Form,
  FormField,
  FormLabel,
  FormControl,
  FormDescription,
  FormError,
  SaveButton,
};
