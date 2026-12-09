// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument -- ra-core's list context types filter values and displayed filters as any */
import { Portal } from '@ark-ui/react/portal';
import { css, cx } from 'park-ui-admin-kit/css';
import { isEqual } from 'es-toolkit';
// compat: lodash-style deep `get` with dotted paths (e.g. `author.name`), as sak uses.
import { get } from 'es-toolkit/compat';
import {
  Bookmark,
  BookmarkMinus,
  BookmarkPlus,
  Filter,
  MinusCircle,
  X,
} from 'lucide-react';
import {
  extractValidSavedQueries,
  FieldTitle,
  FilterLiveForm,
  type SavedQuery,
  useFilterContext,
  useListContext,
  useNavigate,
  useResourceContext,
  useSavedQueries,
  useTranslate,
} from 'ra-core';
import {
  createElement,
  type FormHTMLAttributes,
  type HTMLAttributes,
  isValidElement,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  useState,
} from 'react';
import { Button, type ButtonProps, IconButton } from '../ui/button';
import * as Menu from '../ui/menu';
import { AddSavedQueryDialog, RemoveSavedQueryDialog } from './saved-queries';

const formClass = css({
  alignItems: 'flex-end',
  columnGap: '2',
  display: 'flex',
  flexDirection: 'row',
  flexWrap: 'wrap',
  justifyContent: 'flex-start',
  pointerEvents: 'none',
  rowGap: '3',
});

const inputClass = css({
  display: 'flex',
  flexDirection: 'row',
  gap: '2',
  pointerEvents: 'auto',
  position: 'relative',
});

const hideButton = css({ mt: 'auto' });

const filterButtonClass = css({ display: 'inline-block' });

/** The props a filter input must have for the filter form to show and hide it. */
interface FilterElementProps {
  source: string;
  alwaysOn?: boolean;
  defaultValue?: unknown;
  disabled?: boolean;
  label?: ReactNode;
}

type FilterElement = ReactElement<FilterElementProps>;

const isFilterElement = (node: ReactNode): node is FilterElement =>
  isValidElement<FilterElementProps>(node) &&
  typeof node.props.source === 'string';

// A filter value counts as set as soon as one of its leaves is.
const isEmptyValue = (filterValue: unknown): boolean =>
  filterValue === '' ||
  filterValue === null ||
  filterValue === undefined ||
  (typeof filterValue === 'object' &&
    Object.values(filterValue).every(isEmptyValue));

function StyledForm(props: FormHTMLAttributes<HTMLFormElement>) {
  return <form {...props} className={cx(formClass, props.className)} />;
}

export function FilterFormInput(props: FilterFormInputProps) {
  const { filterElement, handleHide, className } = props;
  const resource = useResourceContext(props);
  const translate = useTranslate();
  const { alwaysOn, ...filterElementProps } = filterElement.props;

  return (
    <div
      data-source={filterElement.props.source}
      className={cx(inputClass, className)}
    >
      {createElement(filterElement.type, {
        ...filterElementProps,
        resource,
        helperText: false,
        // The form already holds the default value (from the List's filterDefaultValues).
        defaultValue: undefined,
      })}
      {alwaysOn === true ? null : (
        <IconButton
          variant="plain"
          colorPalette="gray"
          size="sm"
          className={hideButton}
          onClick={handleHide}
          data-key={filterElement.props.source}
          title={translate('ra.action.remove_filter')}
          aria-label={translate('ra.action.remove_filter')}
        >
          <MinusCircle />
        </IconButton>
      )}
    </div>
  );
}

export interface FilterFormInputProps {
  filterElement: FilterElement;
  handleHide: (event: MouseEvent<HTMLElement>) => void;
  className?: string;
  resource?: string;
}

export function FilterFormBase(props: FilterFormBaseProps) {
  const { filters = [] } = props;
  const resource = useResourceContext(props);
  const { displayedFilters, filterValues, hideFilter } = useListContext();
  const filterElements = filters.filter(isFilterElement);
  if (
    filterElements.some(
      ({ props: { alwaysOn, defaultValue } }) =>
        alwaysOn === true && Boolean(defaultValue)
    )
  ) {
    throw new Error(
      'Cannot use alwaysOn and defaultValue on a filter input. Please set the filterDefaultValues props on the <List> element instead.'
    );
  }
  const shownFilters = filterElements.filter(
    ({ props: { alwaysOn, source } }) =>
      alwaysOn === true ||
      displayedFilters[source] === true ||
      !isEmptyValue(get(filterValues, source))
  );

  const handleHide = (event: MouseEvent<HTMLElement>) => {
    const { key } = event.currentTarget.dataset;
    if (key !== undefined) {
      hideFilter(key);
    }
  };

  return shownFilters.map((filterElement) => (
    <FilterFormInput
      key={filterElement.key ?? filterElement.props.source}
      filterElement={filterElement}
      handleHide={handleHide}
      resource={resource}
    />
  ));
}

export interface FilterFormBaseProps {
  resource?: string;
  filters?: Array<ReactNode>;
}

/**
 * A form for filter inputs with live updates. Included by default in List.
 *
 * To be used in conjunction with FilterButton.
 */
export function FilterForm({
  filters: filtersProp,
  resource,
}: FilterFormProps) {
  const filters = useFilterContext() ?? filtersProp;
  return (
    <FilterLiveForm formComponent={StyledForm} resource={resource}>
      <FilterFormBase filters={filters} resource={resource} />
    </FilterLiveForm>
  );
}

export type FilterFormProps = FilterFormBaseProps;

// The new input mounts only once the list params (synced with the location) are updated, which can take longer than
// sak's single 50ms wait, and the menu hands focus back to its trigger as it closes. So it is looked for a few times.
// Filters without an <input> (a select, …) are left alone, as in sak.
const focusFilterInputLater = (source: string, attemptsLeft = 10): void => {
  setTimeout(() => {
    const input = document.querySelector(`input[name='${source}']`);
    if (input instanceof HTMLInputElement) {
      input.focus();
    } else if (attemptsLeft > 0) {
      focusFilterInputLater(source, attemptsLeft - 1);
    }
  }, 50);
};

/** The query string that applies a saved query. */
const savedQuerySearch = ({ value }: SavedQuery) =>
  new URLSearchParams(
    Object.entries({
      filter: JSON.stringify(value.filter),
      sort: value.sort?.field,
      order: value.sort?.order,
      page: '1',
      perPage: value.perPage?.toString(),
      displayedFilters: JSON.stringify(value.displayedFilters),
    }).flatMap(([key, param]) => (param === undefined ? [] : [[key, param]]))
  ).toString();

interface FilterToShow {
  source: string;
  defaultValue: unknown;
}

/** One filter in the FilterButton menu, checked while its input is shown. */
export function FilterButtonMenuItem(props: FilterButtonMenuItemProps) {
  const { filter, onShow, onHide, displayed } = props;
  const { source, defaultValue, disabled, label } = filter.props;
  const resource = useResourceContext(props);

  return (
    <Menu.CheckboxItem
      className="new-filter-item"
      value={source}
      checked={displayed}
      disabled={disabled}
      data-key={source}
      onCheckedChange={(checked) =>
        checked ? onShow({ source, defaultValue }) : onHide({ source })
      }
    >
      <FieldTitle label={label} source={source} resource={resource} />
      <Menu.ItemIndicator />
    </Menu.CheckboxItem>
  );
}
export interface FilterButtonMenuItemProps {
  filter: FilterElement;
  displayed: boolean;
  onShow: (params: FilterToShow) => void;
  onHide: (params: { source: string }) => void;
  resource?: string;
}

/**
 * A button that opens a dropdown to add, remove, and manage filters.
 *
 * Displays available filters, saved queries, and options to save or clear current filters.
 * Works with the FilterForm to provide a complete filtering UI.
 */
export function FilterButton(props: FilterButtonProps) {
  const {
    filters: filtersProp,
    className,
    disableSaveQuery,
    size,
    variant = 'outline',
    resource: _resource,
    ...rest
  } = props;
  const filters = useFilterContext() ?? filtersProp;
  const resource = useResourceContext(props);
  const translate = useTranslate();
  if (resource === undefined && disableSaveQuery !== true) {
    throw new Error(
      '<FilterButton> must be called inside a ResourceContextProvider, or must provide a resource prop'
    );
  }
  const [savedQueries] = useSavedQueries(resource ?? '');
  const navigate = useNavigate();
  const {
    displayedFilters,
    filterValues,
    perPage,
    setFilters,
    showFilter,
    hideFilter,
    sort,
  } = useListContext();
  const [addSavedQueryDialogOpen, setAddSavedQueryDialogOpen] = useState(false);
  const [removeSavedQueryDialogOpen, setRemoveSavedQueryDialogOpen] =
    useState(false);

  if (filters === undefined) {
    throw new Error(
      'The <FilterButton> component requires the <List filters> prop to be set'
    );
  }

  const currentQuery = {
    filter: filterValues,
    sort,
    perPage,
    displayedFilters,
  };
  const hasFilterValues = !isEqual(filterValues, {});
  const validSavedQueries = extractValidSavedQueries(savedQueries);
  const hasSavedCurrentQuery = validSavedQueries.some((savedQuery) =>
    isEqual(savedQuery.value, currentQuery)
  );
  const togglableFilters = filters
    .filter(isFilterElement)
    .filter((filterElement) => filterElement.props.alwaysOn !== true);

  const handleShow = ({ source, defaultValue }: FilterToShow) => {
    showFilter(source, defaultValue === '' ? undefined : defaultValue);
    focusFilterInputLater(source);
  };

  const handleRemove = ({ source }: { source: string }) => hideFilter(source);

  if (
    togglableFilters.length === 0 &&
    validSavedQueries.length === 0 &&
    !hasFilterValues
  ) {
    return null;
  }
  return (
    <div className={cx(filterButtonClass, className)} {...rest}>
      <Menu.Root positioning={{ placement: 'bottom-start' }}>
        <Menu.Trigger asChild>
          <Button
            className="add-filter"
            variant={variant}
            size={size}
            aria-haspopup="true"
          >
            <Filter />
            {translate('ra.action.add_filter')}
          </Button>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content>
              {togglableFilters.map((filterElement) => (
                <FilterButtonMenuItem
                  key={filterElement.props.source}
                  filter={filterElement}
                  displayed={
                    displayedFilters[filterElement.props.source] === true
                  }
                  resource={resource}
                  onShow={handleShow}
                  onHide={handleRemove}
                />
              ))}
              {(hasFilterValues || validSavedQueries.length > 0) && (
                <Menu.Separator />
              )}
              {validSavedQueries.map((savedQuery, index) =>
                isEqual(savedQuery.value, currentQuery) ? (
                  <Menu.Item
                    key={index}
                    value={`remove-saved-query-${index}`}
                    onSelect={() => setRemoveSavedQueryDialogOpen(true)}
                  >
                    <BookmarkMinus />
                    {translate('ra.saved_queries.remove_label_with_name', {
                      _: 'Remove query "%{name}"',
                      name: savedQuery.label,
                    })}
                  </Menu.Item>
                ) : (
                  <Menu.Item
                    key={index}
                    value={`saved-query-${index}`}
                    onSelect={() =>
                      navigate({ search: savedQuerySearch(savedQuery) })
                    }
                  >
                    <Bookmark />
                    {savedQuery.label}
                  </Menu.Item>
                )
              )}
              {hasFilterValues &&
                !hasSavedCurrentQuery &&
                disableSaveQuery !== true && (
                  <Menu.Item
                    value="save-query"
                    onSelect={() => setAddSavedQueryDialogOpen(true)}
                  >
                    <BookmarkPlus />
                    {translate('ra.saved_queries.new_label', {
                      _: 'Save current query...',
                    })}
                  </Menu.Item>
                )}
              {hasFilterValues && (
                <Menu.Item
                  value="remove-all-filters"
                  onSelect={() => setFilters({}, {})}
                >
                  <X />
                  {translate('ra.action.remove_all_filters', {
                    _: 'Remove all filters',
                  })}
                </Menu.Item>
              )}
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
      {disableSaveQuery === true ? null : (
        <>
          <AddSavedQueryDialog
            open={addSavedQueryDialogOpen}
            onClose={() => setAddSavedQueryDialogOpen(false)}
          />
          <RemoveSavedQueryDialog
            open={removeSavedQueryDialogOpen}
            onClose={() => setRemoveSavedQueryDialogOpen(false)}
          />
        </>
      )}
    </div>
  );
}

export interface FilterButtonProps extends HTMLAttributes<HTMLDivElement> {
  className?: string;
  disableSaveQuery?: boolean;
  filters?: Array<ReactNode>;
  resource?: string;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
}
