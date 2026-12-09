// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/strict-boolean-expressions, @typescript-eslint/no-unnecessary-condition, @typescript-eslint/prefer-nullish-coalescing -- ra-core props and contexts are loosely typed (any), so runtime guards are needed */
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- ra-core hooks and contexts are typed any */
import { createListCollection } from '@ark-ui/react/combobox';
import { Portal } from '@ark-ui/react/portal';
import { isNil } from 'es-toolkit';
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
import { isValidElement, type ReactNode, useState } from 'react';
import {
  type SupportCreateSuggestionOptions,
  useSupportCreateSuggestion,
} from '../../hooks/useSupportCreateSuggestion';
import * as Combobox from '../ui/combobox';
import { FormError, FormField, FormLabel } from './form';
import { InputHelperText } from './input-helper-text';
import { popupLayer } from './popup-layer';

/** @package */
export const textOf = (node: ReactNode) =>
  typeof node === 'string' || typeof node === 'number' ? String(node) : '';

/** @package */
export const matchesFilter = (
  text: ReactNode,
  value: unknown,
  filter: string
) =>
  (isValidElement(text) ? String(value) : textOf(text))
    .toLowerCase()
    .includes(filter.trim().toLowerCase());

const defaultFilterToQuery = (searchText: string) => ({ q: searchText });

function useAutocompleteInput(props: AutocompleteInputProps) {
  const {
    filterToQuery = defaultFilterToQuery,
    inputText,
    create,
    createValue,
    createLabel,
    createHintValue,
    createItemLabel,
    onCreate,
    optionText,
  } = props;
  const {
    allChoices = [],
    source,
    resource,
    isFromReference,
    setFilters,
  } = useChoicesContext(props);
  const { id, field, isRequired } = useInput({ ...props, source });
  const translate = useTranslate();
  const placeholder =
    props.placeholder ?? translate('ra.action.search', { _: 'Search...' });
  const isClearable = !isRequired && !isNil(field.value) && field.value !== '';

  const getRecordRepresentation = useGetRecordRepresentation(resource);
  const { getChoiceText, getChoiceValue } = useChoices({
    optionText:
      props.optionText ?? (isFromReference ? getRecordRepresentation : 'name'),
    optionValue: props.optionValue ?? 'id',
    disableValue: props.disableValue,
    translateChoice: props.translateChoice ?? !isFromReference,
  });

  // What users typed since the dropdown opened; the input shows the selected choice otherwise.
  const [filterValue, setFilterValue] = useState<string | undefined>(undefined);
  const selectedChoice = allChoices.find(
    (choice) => getChoiceValue(choice) === field.value
  );
  const selectedText =
    selectedChoice === undefined
      ? ''
      : textOf(
          typeof inputText === 'function'
            ? inputText(selectedChoice)
            : (inputText ?? getChoiceText(selectedChoice))
        );

  const resetFilter = () => {
    setFilterValue(undefined);
    setFilters(filterToQuery(''));
  };

  const handleReset = () => {
    field.onChange('');
    setFilterValue(undefined);
    if (isFromReference) {
      setFilters(filterToQuery(''));
    }
  };

  const handleChange = (choice: unknown) => {
    if (field.value === getChoiceValue(choice) && !isRequired) {
      handleReset();
      return;
    }
    field.onChange(getChoiceValue(choice));
    setFilterValue(undefined);
  };

  const {
    getCreateItem,
    handleChange: handleChangeWithCreateSupport,
    createElement,
    getOptionDisabled,
  } = useSupportCreateSuggestion({
    create,
    createLabel,
    createValue,
    createHintValue,
    createItemLabel,
    onCreate,
    handleChange,
    optionText,
    filter: filterValue,
  });

  const filter = filterValue ?? '';
  const createItem =
    (create || onCreate) && (filter !== '' || createLabel)
      ? getCreateItem(filter)
      : null;
  // A reference input filters through its ChoicesContext (the dataProvider); local choices are filtered here, by text.
  const matchingChoices =
    isFromReference || filter === ''
      ? allChoices
      : allChoices.filter((choice) =>
          matchesFilter(getChoiceText(choice), getChoiceValue(choice), filter)
        );
  const finalChoices: Array<unknown> = createItem
    ? [...matchingChoices, createItem]
    : matchingChoices;
  const collection = createListCollection<unknown>({
    items: finalChoices,
    itemToValue: (choice) => String(getChoiceValue(choice)),
    itemToString: (choice) => textOf(getChoiceText(choice)),
    isItemDisabled: (choice) => getOptionDisabled(choice),
  });

  return {
    id,
    field,
    isRequired,
    source,
    resource,
    placeholder,
    selectedText,
    filterValue,
    finalChoices,
    collection,
    isClearable,
    clearLabel: translate('ra.action.clear_input_value', { _: 'Clear value' }),
    noResultsLabel:
      props.noResultsText === undefined
        ? translate('ra.navigation.no_results', { _: 'No results found' })
        : translate(props.noResultsText, { _: props.noResultsText }),
    getChoiceText,
    getChoiceValue,
    createElement,
    handleOpenChange: (open: boolean, reason: string | undefined) => {
      // Reset the filter when the dropdown is closed. Ark closes it before reporting a selection: the filter is kept
      // until then, as the selected option may be the "create" one built from it.
      if (!open && reason !== 'item-select') {
        resetFilter();
      }
    },
    handleFilterChange: (nextFilter: string) => {
      setFilterValue(nextFilter);
      // We don't want the ChoicesContext to filter the choices if the input
      // is not from a reference as it would also filter out the selected values
      if (isFromReference) {
        setFilters(filterToQuery(nextFilter));
      }
    },
    handleSelect: (itemValue: string) => {
      const choice = finalChoices.find(
        (candidate) => String(getChoiceValue(candidate)) === itemValue
      );
      resetFilter();
      return choice === undefined
        ? undefined
        : handleChangeWithCreateSupport(choice);
    },
    handleReset,
  };
}

/**
 * Form control that lets users choose a value from a list using a dropdown with autocompletion.
 *
 * This input allows editing scalar values with a searchable dropdown interface. It supports creating
 * new choices on the fly and works seamlessly inside ReferenceInput for editing foreign key relationships.
 * Unless the input is required, users can empty it with the clear button next to the dropdown arrow.
 *
 * @example
 * <AutocompleteInput
 *   source="category"
 *   choices={[
 *     { id: 'tech', name: 'Tech' },
 *     { id: 'lifestyle', name: 'Lifestyle' },
 *   ]}
 * />
 * <ReferenceInput label="Author" source="author_id" reference="authors">
 *   <AutocompleteInput />
 * </ReferenceInput>
 */
export function AutocompleteInput(props: AutocompleteInputProps) {
  const {
    id,
    field,
    isRequired,
    source,
    resource,
    placeholder,
    selectedText,
    filterValue,
    finalChoices,
    collection,
    isClearable,
    clearLabel,
    noResultsLabel,
    getChoiceText,
    getChoiceValue,
    createElement,
    handleOpenChange,
    handleFilterChange,
    handleSelect,
    handleReset,
  } = useAutocompleteInput(props);

  return (
    <>
      <FormField className={props.className} id={id} name={field.name}>
        {props.label !== false && (
          <FormLabel>
            <FieldTitle
              label={props.label}
              source={props.source ?? source}
              resource={resource}
              isRequired={isRequired}
            />
          </FormLabel>
        )}
        <Combobox.Root
          collection={collection}
          value={
            isNil(field.value) || field.value === ''
              ? []
              : [String(field.value)]
          }
          inputValue={filterValue ?? selectedText}
          onInputValueChange={({ inputValue, reason }) => {
            if (reason === 'input-change') {
              handleFilterChange(inputValue);
            }
          }}
          onValueChange={({ value }) => {
            if (value.length === 0) {
              handleReset();
            }
          }}
          onSelect={({ itemValue }) => handleSelect(itemValue)}
          onOpenChange={({ open, reason }) => handleOpenChange(open, reason)}
          inputBehavior="autohighlight"
          openOnClick
          lazyMount
          unmountOnExit
          positioning={{ sameWidth: true }}
          translations={{ clearTriggerLabel: clearLabel }}
        >
          <Combobox.Control>
            <Combobox.Input placeholder={placeholder} onBlur={field.onBlur} />
            <Combobox.IndicatorGroup>
              {isClearable && <Combobox.ClearTrigger />}
              <Combobox.Trigger />
            </Combobox.IndicatorGroup>
          </Combobox.Control>
          <Portal>
            <Combobox.Positioner>
              <Combobox.Content className={popupLayer}>
                <Combobox.Empty>{noResultsLabel}</Combobox.Empty>
                {finalChoices.map((choice) => (
                  <Combobox.Item key={getChoiceValue(choice)} item={choice}>
                    <Combobox.ItemText>
                      {getChoiceText(choice)}
                    </Combobox.ItemText>
                    <Combobox.ItemIndicator />
                  </Combobox.Item>
                ))}
              </Combobox.Content>
            </Combobox.Positioner>
          </Portal>
        </Combobox.Root>
        <InputHelperText helperText={props.helperText} />
        <FormError />
      </FormField>
      {createElement}
    </>
  );
}

export type AutocompleteInputProps = Omit<InputProps, 'source'> &
  Omit<SupportCreateSuggestionOptions, 'handleChange' | 'filter'> &
  Partial<Pick<InputProps, 'source'>> &
  ChoicesProps & {
    className?: string;
    disableValue?: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the query shape is whatever the dataProvider accepts
    filterToQuery?: (searchText: string) => any;
    translateChoice?: boolean;
    placeholder?: string;
    /** Shown in the dropdown when no choice matches (a translation key, or text); `ra.navigation.no_results` by default. */
    noResultsText?: string;
    /** Text shown in the input for the selected choice. Only text can be shown in an input. */
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- choices are any-typed records
    inputText?: ReactNode | ((option: any) => ReactNode);
  };
