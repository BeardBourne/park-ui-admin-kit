// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/strict-boolean-expressions, @typescript-eslint/no-unnecessary-condition, @typescript-eslint/no-useless-default-assignment, @typescript-eslint/prefer-nullish-coalescing, @typescript-eslint/no-unnecessary-type-parameters, @typescript-eslint/no-redundant-type-constituents -- ra-core props and contexts are loosely typed (any), so runtime guards are needed */
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- ra-core hooks and contexts are typed any */
import type { Identifier, OptionText } from 'ra-core';
import { useTranslate } from 'ra-core';
// compat: lodash-style deep `set` with dotted paths, which the root `es-toolkit` lacks.
import { set } from 'es-toolkit/compat';
import {
  type ChangeEvent,
  createContext,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useContext,
  useRef,
  useState,
} from 'react';

const isChangeEvent = (
  value: unknown
): value is ChangeEvent<HTMLInputElement> =>
  typeof value === 'object' && value !== null && 'target' in value;

const isCreateValue = (value: unknown, createValue: string) =>
  value === createValue ||
  (typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    value.id === createValue);

const isHintValue = (option: unknown, hintValue: string) =>
  option === hintValue ||
  (typeof option === 'object' &&
    option !== null &&
    'id' in option &&
    option.id === hintValue);

const CreateSuggestionContext = createContext<
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- one context shared by inputs with different choice types
  CreateSuggestionContextValue<any> | undefined
>(undefined);

/**
 * This hook provides support for suggestion creation in inputs which have choices.
 *
 * @param options The hook option
 * @param {ReactElement} options.create A react element which will be rendered when users choose to create a new choice. This component must call the `useCreateSuggestionContext` hook which provides `onCancel`, `onCreate` and `filter`.
 * @param {ReactNode|string} options.createLabel Optional. The label for the choice item allowing users to create a new choice. Can be a translation key. Defaults to `ra.action.create`.
 * @param {string|Function} options.createItemLabel Optional. The label for the choice item allowing users to create a new choice when they already entered a filter.
 * @param {any} options.createValue Optional. The value for the choice item allowing users to create a new choice. Defaults to `@@ra-create`.
 * @param {any} options.createHintValue Optional. The value for the (disabled) item hinting users on how to create a new choice. Defaults to `@@ra-create-hint`.
 * @param {String} options.filter Optional. The filter users may have already entered. Useful for autocomplete inputs for example.
 * @param {OnCreateHandler} options.onCreate Optional. A function which will be called when users choose to create a new choice, if the `create` option wasn't provided.
 * @param {Function} options.handleChange A function to pass to the input.
 */
export const useSupportCreateSuggestion = <T = unknown,>(
  options: SupportCreateSuggestionOptions<T>
): UseSupportCreateValue<T> => {
  const {
    create,
    createLabel = 'ra.action.create',
    createItemLabel,
    createValue = '@@ra-create',
    createHintValue = '@@ra-create-hint',
    optionText = 'name',
    filter,
    handleChange,
    onCreate,
  } = options;

  const translate = useTranslate();
  const [renderOnCreate, setRenderOnCreate] = useState(false);
  const filterRef = useRef(filter);

  return {
    createId: createValue,
    createHintId: createHintValue,
    getCreateItem: (nextFilter?: string) => {
      filterRef.current = nextFilter;

      return set(
        { id: createItemLabel && !nextFilter ? createHintValue : createValue },
        typeof optionText === 'string' ? optionText : 'name',
        nextFilter && createItemLabel
          ? typeof createItemLabel === 'string'
            ? translate(createItemLabel, {
                item: nextFilter,
                _: createItemLabel,
              })
            : createItemLabel(nextFilter)
          : typeof createLabel === 'string'
            ? translate(createLabel, { _: createLabel })
            : createLabel
      );
    },
    handleChange: async (eventOrValue) => {
      const value = isChangeEvent(eventOrValue)
        ? eventOrValue.target.value
        : eventOrValue;
      const finalValue = Array.isArray(value) ? [...value].pop() : value;

      if (!isCreateValue(finalValue, createValue)) {
        handleChange(eventOrValue);
        return;
      }
      if (isValidElement(create)) {
        setRenderOnCreate(true);
        return;
      }
      if (!onCreate) {
        // this should never happen because the createValue is only added if a create function is provided
        throw new Error(
          'To create a new option, you must pass an onCreate function or a create element.'
        );
      }
      const newSuggestion = await onCreate(filter);
      // Nothing created (e.g. users cancelled): keep the current value rather than selecting the create item.
      if (newSuggestion) {
        handleChange(newSuggestion);
      }
    },
    createElement:
      renderOnCreate && isValidElement(create) ? (
        <CreateSuggestionContext.Provider
          value={{
            filter: filterRef.current,
            onCancel: () => setRenderOnCreate(false),
            onCreate: (item) => {
              setRenderOnCreate(false);
              handleChange(item);
            },
          }}
        >
          {create}
        </CreateSuggestionContext.Provider>
      ) : null,
    getOptionDisabled: (option) => isHintValue(option, createHintValue),
  };
};

export interface SupportCreateSuggestionOptions<T = unknown> {
  create?: ReactElement;
  createValue?: string;
  createHintValue?: string;
  createLabel?: ReactNode;
  createItemLabel?: string | ((filter: string) => ReactNode);
  filter?: string;
  handleChange: (value: T | ChangeEvent) => void;
  onCreate?: OnCreateHandler;
  optionText?: OptionText;
}

export interface UseSupportCreateValue<T = unknown> {
  createId: string;
  createHintId: string;
  getCreateItem: (filterValue?: string) => {
    id: Identifier;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the label lives under a user-chosen `optionText` path
    [key: string]: any;
  };
  handleChange: (eventOrValue: ChangeEvent | T) => Promise<void>;
  createElement: ReactElement | null;
  getOptionDisabled: (option: T) => boolean;
}

interface CreateSuggestionContextValue<T = unknown> {
  filter?: string;
  onCreate: (choice: T) => void;
  onCancel: () => void;
}

export const useCreateSuggestionContext = () => {
  const context = useContext(CreateSuggestionContext);
  if (!context) {
    throw new Error(
      'useCreateSuggestionContext must be used inside a CreateSuggestionContext.Provider'
    );
  }
  return context;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the created choice is whatever shape the app's records have
type OnCreateHandler = (filter?: string) => any | Promise<any>;
