// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/strict-boolean-expressions, @typescript-eslint/no-unnecessary-condition, @typescript-eslint/no-useless-default-assignment, @typescript-eslint/prefer-nullish-coalescing, @typescript-eslint/no-unnecessary-type-parameters, @typescript-eslint/no-redundant-type-constituents -- ra-core props and contexts are loosely typed (any), so runtime guards are needed */
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- ra-core hooks and contexts are typed any */
import { createListCollection } from '@ark-ui/react/collection';
import { Portal } from '@ark-ui/react/portal';
import { css } from 'park-ui-admin-kit/css';
import { X } from 'lucide-react';
import {
  type ChoicesProps,
  FieldTitle,
  type InputProps,
  useChoices,
  useChoicesContext,
  useGetRecordRepresentation,
  useInput,
  useTranslate,
} from 'ra-core';
import {
  type ChangeEvent,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  useEffect,
} from 'react';
import {
  type SupportCreateSuggestionOptions,
  useSupportCreateSuggestion,
} from '../../hooks/useSupportCreateSuggestion';
import * as Select from '../ui/select';
import { Skeleton } from '../ui/skeleton';
import { isNil } from 'es-toolkit';
import { FormError, FormField, FormLabel } from './form';
import { InputHelperText } from './input-helper-text';
import { popupLayer } from './popup-layer';

const field = css({ minW: '20', width: 'full' });
const skeleton = css({ h: '10', width: 'full' });
const control = css({ position: 'relative' });
// Keeps the value clear of the clear button, which overlays the trigger's end.
const clearableValue = css({ me: '6' });
const reset = css({
  position: 'absolute',
  top: '0',
  bottom: '0',
  insetEnd: '9',
  alignItems: 'center',
  bg: 'transparent',
  border: '0',
  p: '0',
  color: 'fg.muted',
  cursor: 'pointer',
  display: 'inline-flex',
  opacity: '0.6',
  _hover: { opacity: '1' },
  '& svg': { boxSize: '4' },
});

const isText = (label: ReactNode) =>
  typeof label === 'string' || typeof label === 'number';

const labelAsText = (label: ReactNode, fallback: string) =>
  isText(label) ? String(label) : fallback;

type Choice = { value: string; label: ReactNode; disabled: boolean };

function ChoicesSelect({
  id,
  items,
  value,
  onValueChange,
  placeholder,
  disabled,
  clearLabel,
  onClear,
}: {
  id: string;
  items: Array<Choice>;
  value: string;
  onValueChange: (value: string) => void;
  placeholder: string | undefined;
  disabled: boolean | undefined;
  /** Shows the clear button when set. */
  clearLabel: string | undefined;
  onClear: () => void;
}) {
  const collection = createListCollection({
    items,
    itemToValue: (item) => item.value,
    itemToString: (item) => labelAsText(item.label, item.value),
    isItemDisabled: (item) => item.disabled,
  });
  const selected = items.find((item) => item.value === value);
  return (
    <Select.Root
      ids={{ trigger: id }}
      collection={collection}
      value={value === '' ? [] : [value]}
      onValueChange={(details) => onValueChange(details.value[0] ?? '')}
      disabled={disabled}
    >
      <Select.Control className={control}>
        <Select.Trigger>
          <Select.ValueText
            placeholder={placeholder}
            className={clearLabel === undefined ? undefined : clearableValue}
          >
            {selected && !isText(selected.label) ? selected.label : null}
          </Select.ValueText>
          <Select.IndicatorGroup>
            <Select.Indicator />
          </Select.IndicatorGroup>
        </Select.Trigger>
        {clearLabel === undefined ? null : (
          // Beside the trigger, not inside it: a button may not nest in another.
          <button
            type="button"
            aria-label={clearLabel}
            className={reset}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              onClear();
            }}
          >
            <X />
          </button>
        )}
      </Select.Control>
      <Portal>
        <Select.Positioner>
          <Select.Content className={popupLayer}>
            {collection.items.map((item) => (
              <Select.Item key={item.value} item={item}>
                <Select.ItemText>{item.label}</Select.ItemText>
                <Select.ItemIndicator />
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Positioner>
      </Portal>
      <Select.HiddenSelect />
    </Select.Root>
  );
}

export function SelectInput(props: SelectInputProps) {
  const {
    choices: choicesProp,
    isLoading: isLoadingProp,
    isFetching: isFetchingProp,
    isPending: isPendingProp,
    resource: resourceProp,
    source: sourceProp,

    optionText,
    optionValue,
    disableValue = 'disabled',
    translateChoice,
    createValue,
    createHintValue,

    alwaysOn,
    defaultValue,
    format,
    label,
    helperText,
    name,
    onBlur,
    onChange,
    parse,
    validate,
    readOnly,
    disabled,

    emptyText = '',
    emptyValue = '',
    filter: _filter,
    create,
    createLabel,
    onCreate,

    ...rest
  } = props;
  const translate = useTranslate();

  useEffect(() => {
    if (isNil(emptyValue)) {
      throw new Error(
        'emptyValue being set to null or undefined is not supported. Use parse to turn the empty string into null.'
      );
    }
  }, [emptyValue]);

  const {
    allChoices,
    isPending,
    error: fetchError,
    source,
    resource,
    isFromReference,
  } = useChoicesContext({
    choices: choicesProp,
    isLoading: isLoadingProp,
    isFetching: isFetchingProp,
    isPending: isPendingProp,
    resource: resourceProp,
    source: sourceProp,
  });

  if (source === undefined) {
    throw new Error(
      "If you're not wrapping the SelectInput inside a ReferenceInput, you must provide the source prop"
    );
  }

  if (!isPending && !fetchError && allChoices === undefined) {
    throw new Error(
      "If you're not wrapping the SelectInput inside a ReferenceInput, you must provide the choices prop"
    );
  }

  const getRecordRepresentation = useGetRecordRepresentation(resource);
  const { getChoiceText, getChoiceValue, getDisableValue } = useChoices({
    optionText:
      optionText ?? (isFromReference ? getRecordRepresentation : undefined),
    optionValue,
    disableValue,
    translateChoice: translateChoice ?? !isFromReference,
    createValue,
    createHintValue,
  });
  const {
    id,
    field: inputField,
    isRequired,
  } = useInput({
    alwaysOn,
    defaultValue,
    format,
    label,
    helperText,
    name,
    onBlur,
    onChange,
    parse,
    resource,
    source,
    validate,
    readOnly,
    disabled,
  });

  const emptyLabel =
    typeof emptyText === 'string'
      ? emptyText === ''
        ? ' '
        : translate(emptyText, { _: emptyText })
      : emptyText;

  const handleChange = (value: string | ChangeEvent) => {
    if (typeof value !== 'string') {
      return;
    }
    if (value === emptyValue) {
      inputField.onChange(emptyValue);
      return;
    }
    const choice = allChoices?.find(
      (candidate) => getChoiceValue(candidate) === value
    );
    inputField.onChange(choice ? getChoiceValue(choice) : value);
  };

  const {
    getCreateItem,
    handleChange: handleChangeWithCreateSupport,
    createElement,
  } = useSupportCreateSuggestion({
    create,
    createLabel,
    createValue,
    createHintValue,
    onCreate,
    handleChange,
    optionText,
  });

  const labelElement =
    label !== '' && label !== false ? (
      <FormLabel>
        <FieldTitle
          label={label}
          source={source}
          resource={resourceProp}
          isRequired={isRequired}
        />
      </FormLabel>
    ) : null;

  if (isPending) {
    return (
      <FormField id={id} name={inputField.name} className={field}>
        {labelElement}
        <Skeleton className={skeleton} />
        <InputHelperText helperText={helperText} />
        <FormError />
      </FormField>
    );
  }

  const createItem = create || onCreate ? getCreateItem() : null;
  const finalChoices = [
    ...(fetchError ? [] : allChoices),
    ...(createItem ? [createItem] : []),
  ];
  const items = finalChoices.map((choice) => ({
    value: String(getChoiceValue(choice)),
    label: getChoiceText(
      createItem && choice?.id === createItem.id ? createItem : choice
    ),
    disabled: Boolean(getDisableValue(choice)),
  }));
  const hasValue = Boolean(inputField.value) && inputField.value !== emptyValue;

  return (
    <>
      <FormField id={id} name={inputField.name} className={field} {...rest}>
        {labelElement}
        <ChoicesSelect
          id={id}
          items={items}
          value={inputField.value?.toString() || emptyValue}
          onValueChange={handleChangeWithCreateSupport}
          placeholder={typeof emptyLabel === 'string' ? emptyLabel : undefined}
          disabled={inputField.disabled}
          clearLabel={
            hasValue && !isRequired
              ? translate('ra.action.clear_input_value', { _: 'Clear value' })
              : undefined
          }
          onClear={() => inputField.onChange(emptyValue)}
        />
        <InputHelperText helperText={helperText} />
        <FormError />
      </FormField>
      {createElement}
    </>
  );
}

export type SelectInputProps = ChoicesProps &
  // Source is optional as SelectInput can be used inside a ReferenceInput that already defines the source
  Partial<InputProps> &
  Omit<SupportCreateSuggestionOptions, 'handleChange'> & {
    emptyText?: string | ReactElement;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- any value can stand for "empty"
    emptyValue?: any;
    onChange?: (value: string) => void;
  } & Omit<ComponentProps<typeof FormField>, 'id' | 'name' | 'children'>;
