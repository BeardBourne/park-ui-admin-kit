// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/strict-boolean-expressions, @typescript-eslint/no-unnecessary-condition, @typescript-eslint/prefer-nullish-coalescing -- ra-core props and contexts are loosely typed (any), so runtime guards are needed */
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- ra-core hooks and contexts are typed any */
import {
  Combobox as ArkCombobox,
  createListCollection,
} from '@ark-ui/react/combobox';
import { Portal } from '@ark-ui/react/portal';
import { css, cx } from 'park-ui-admin-kit/css';
import { tagsInput } from 'park-ui-admin-kit/recipes';
import { X } from 'lucide-react';
import {
  FieldTitle,
  useChoices,
  useChoicesContext,
  useGetRecordRepresentation,
  useInput,
  useTranslate,
} from 'ra-core';
import { type KeyboardEvent, type PointerEvent, useState } from 'react';
import { useSupportCreateSuggestion } from '../../hooks/useSupportCreateSuggestion';
import * as Combobox from '../ui/combobox';
import {
  type AutocompleteInputProps,
  matchesFilter,
  textOf,
} from './autocomplete-input';
import { FormError, FormField, FormLabel } from './form';
import { InputHelperText } from './input-helper-text';
import { popupLayer } from './popup-layer';

// Chips sit inside the control before the search input, styled like TextArrayInput's (Park UI's tagsInput), so both
// array inputs look alike.
const tags = tagsInput();
// Room above and below, which the recipe leaves out: it shows as soon as the chips take a second line. One line of them
// is as tall as before.
const control = cx(tags.control, css({ py: '1' }));
const removeButton = cx(
  tags.itemDeleteTrigger,
  css({ focusVisibleRing: 'inside', _disabled: { cursor: 'not-allowed' } })
);
const srOnly = css({ srOnly: true });

// As in Ark's TagsInput, pressing on the control's empty space focuses the search input.
const focusInputOnControlPress = (event: PointerEvent<HTMLDivElement>) => {
  if (event.target === event.currentTarget) {
    event.preventDefault();
    event.currentTarget.querySelector('input')?.focus();
  }
};

const defaultFilterToQuery = (searchText: string) => ({ q: searchText });

function useAutocompleteArrayInput(props: AutocompleteArrayInputProps) {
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

  const getRecordRepresentation = useGetRecordRepresentation(resource);
  const { getChoiceText, getChoiceValue } = useChoices({
    optionText:
      props.optionText ?? (isFromReference ? getRecordRepresentation : 'name'),
    optionValue: props.optionValue ?? 'id',
    disableValue: props.disableValue,
    translateChoice: props.translateChoice ?? !isFromReference,
    createValue,
    createHintValue,
  });

  const values: Array<unknown> = Array.isArray(field.value) ? field.value : [];
  const isSelected = (choice: unknown) =>
    values.includes(getChoiceValue(choice));
  const availableChoices = allChoices.filter((choice) => !isSelected(choice));
  const selectedChoices = allChoices.filter(isSelected);
  const [filterValue, setFilterValue] = useState('');

  const resetFilter = () => {
    setFilterValue('');
    if (isFromReference) {
      setFilters(filterToQuery(''));
    }
  };

  const handleChange = (choice: unknown) => {
    resetFilter();
    const value = getChoiceValue(choice);
    // a newly created choice may already be selected
    if (values.includes(value)) {
      return;
    }
    field.onChange([...values, value]);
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

  const createItem =
    (create || onCreate) && (filterValue !== '' || createLabel)
      ? getCreateItem(filterValue)
      : null;
  const matchingChoices =
    isFromReference || filterValue === ''
      ? availableChoices
      : availableChoices.filter((choice) =>
          matchesFilter(
            getChoiceText(choice),
            getChoiceValue(choice),
            filterValue
          )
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
    filterValue,
    selectedChoices,
    finalChoices,
    collection,
    removeLabel: translate('ra.action.remove', { _: 'Remove' }),
    getChoiceText,
    getChoiceValue,
    getInputText: (choice: unknown) =>
      typeof inputText === 'function'
        ? inputText(choice)
        : (inputText ?? getChoiceText(choice)),
    createElement,
    handleUnselect: (choice: unknown) =>
      field.onChange(
        values.filter((value) => value !== getChoiceValue(choice))
      ),
    handleKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
      if (
        (event.key === 'Delete' || event.key === 'Backspace') &&
        event.currentTarget.value === ''
      ) {
        field.onChange(values.slice(0, -1));
      }
    },
    handleFilterChange: (nextFilter: string) => {
      setFilterValue(nextFilter);
      // We don't want the ChoicesContext to filter the choices if the input
      // is not from a reference as it would also filter out the selected values
      if (isFromReference) {
        setFilters(filterToQuery(nextFilter), undefined, true);
      }
    },
    handleSelect: (itemValue: string) => {
      const choice = finalChoices.find(
        (candidate) => String(getChoiceValue(candidate)) === itemValue
      );
      return choice === undefined
        ? undefined
        : handleChangeWithCreateSupport(choice);
    },
    handleOpenChange: (open: boolean) => {
      if (!open) {
        resetFilter();
      }
    },
  };
}

/**
 * Form control that lets users choose multiple values from a list using a dropdown with autocompletion.
 *
 * This input allows editing array values with a searchable dropdown interface and displays selected items as removable
 * badges. Works seamlessly inside ReferenceArrayInput for creating and editing many-to-many relationships.
 *
 * @example
 * <AutocompleteArrayInput
 *   source="tags"
 *   choices={[
 *     { id: 'tech', name: 'Tech' },
 *     { id: 'news', name: 'News' },
 *   ]}
 * />
 * <ReferenceArrayInput source="tag_ids" reference="tags">
 *   <AutocompleteArrayInput />
 * </ReferenceArrayInput>
 */
export function AutocompleteArrayInput(props: AutocompleteArrayInputProps) {
  const {
    id,
    field,
    isRequired,
    source,
    resource,
    placeholder,
    filterValue,
    selectedChoices,
    finalChoices,
    collection,
    removeLabel,
    getChoiceText,
    getChoiceValue,
    getInputText,
    createElement,
    handleUnselect,
    handleKeyDown,
    handleFilterChange,
    handleSelect,
    handleOpenChange,
  } = useAutocompleteArrayInput(props);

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
          className={tags.root}
          collection={collection}
          // Selected choices are listed as chips, not in the dropdown, so the combobox itself never holds a value.
          value={[]}
          inputValue={filterValue}
          onInputValueChange={({ inputValue, reason }) => {
            if (reason === 'input-change') {
              handleFilterChange(inputValue);
            }
          }}
          onSelect={({ itemValue }) => handleSelect(itemValue)}
          onOpenChange={({ open }) => handleOpenChange(open)}
          inputBehavior="autohighlight"
          closeOnSelect={false}
          openOnClick
          lazyMount
          unmountOnExit
          positioning={{ sameWidth: true }}
        >
          <ArkCombobox.Control
            className={control}
            onPointerDown={focusInputOnControlPress}
          >
            {selectedChoices.map((choice) => (
              <span key={getChoiceValue(choice)} className={tags.itemPreview}>
                <span className={tags.itemText}>{getInputText(choice)}</span>
                <button
                  type="button"
                  className={removeButton}
                  disabled={field.disabled}
                  onClick={() => handleUnselect(choice)}
                >
                  <span className={srOnly}>{removeLabel}</span>
                  <X aria-hidden />
                </button>
              </span>
            ))}
            <ArkCombobox.Input
              className={tags.input}
              placeholder={
                selectedChoices.length === 0 ? placeholder : undefined
              }
              onKeyDown={handleKeyDown}
              onBlur={field.onBlur}
            />
          </ArkCombobox.Control>
          {finalChoices.length > 0 && (
            <Portal>
              <Combobox.Positioner>
                <Combobox.Content className={popupLayer}>
                  {finalChoices.map((choice) => (
                    <Combobox.Item key={getChoiceValue(choice)} item={choice}>
                      <Combobox.ItemText>
                        {getChoiceText(choice)}
                      </Combobox.ItemText>
                    </Combobox.Item>
                  ))}
                </Combobox.Content>
              </Combobox.Positioner>
            </Portal>
          )}
        </Combobox.Root>
        <InputHelperText helperText={props.helperText} />
        <FormError />
      </FormField>
      {createElement}
    </>
  );
}

export type AutocompleteArrayInputProps = AutocompleteInputProps;
