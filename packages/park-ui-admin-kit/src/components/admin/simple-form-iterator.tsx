// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return -- ra-core's records and array items are any-typed */
import { css, cx } from 'park-ui-admin-kit/css';
// compat: lodash-style `get` with a dotted path (`items.0.tags`), which the root `es-toolkit` lacks.
import { get } from 'es-toolkit/compat';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  PlusCircle,
  Trash,
  XCircle,
} from 'lucide-react';
import {
  type RaRecord,
  RecordContextProvider,
  SimpleFormIteratorBase,
  type SimpleFormIteratorDisableRemoveFunction,
  SimpleFormIteratorItemBase,
  type SimpleFormIteratorItemBaseProps,
  useArrayInput,
  useGetArrayInputNewItemDefaults,
  useRecordContext,
  useResourceContext,
  useSimpleFormIterator,
  useSimpleFormIteratorItem,
  useTranslate,
  useWrappedSource,
} from 'ra-core';
import {
  type ComponentProps,
  type ReactElement,
  type Ref,
  useState,
} from 'react';
import type { UseFieldArrayReturn } from 'react-hook-form';
import { Confirm } from './confirm';
import { IconButtonWithTooltip } from './icon-button-with-tooltip';

type GetItemLabelFunc = (index: number) => string | ReactElement;

const iterator = css({ width: 'full' });
const list = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
  listStyle: 'none',
  m: '0',
  p: '0',
});
const toolbar = css({
  alignItems: 'center',
  display: 'flex',
  flexDirection: 'row',
  gap: '2',
});
const item = css({
  alignItems: 'flex-start',
  borderBottomWidth: '1px',
  borderColor: 'border',
  display: 'flex',
  flexDirection: 'row',
  gap: '2',
  justifyContent: 'space-between',
  pb: '2',
  _last: { borderBottomWidth: '0' },
  // Align the buttons with the input, below its label
  '&:has(label) > .simple-form-iterator-item-actions': { mt: '6.5' },
});
const itemLabel = css({ color: 'fg.muted', mb: '2', textStyle: 'sm' });
const inputs = css({
  display: 'flex',
  flex: '1',
  flexDirection: 'column',
  gap: '2',
});
const inlineInputs = css({ flexDirection: { base: 'column', sm: 'row' } });
const actions = css({
  alignItems: 'center',
  display: 'flex',
  flexDirection: 'row',
  gap: '1',
  h: '10',
});
const reorder = css({ display: 'inline-flex' });

/**
 * Up and down buttons for reordering items in a SimpleFormIterator.
 *
 * @example
 * <SimpleFormIterator reOrderButtons={<ReOrderButtons />}>...</SimpleFormIterator>
 */
export function ReOrderButtons({ className }: { className?: string }) {
  const { index, total, reOrder } = useSimpleFormIteratorItem();
  const { source } = useSimpleFormIterator();

  return (
    <span
      className={cx(
        'button-reorder',
        `button-reorder-${source}-${index}`,
        reorder,
        className
      )}
    >
      <IconButtonWithTooltip
        label="ra.action.move_up"
        onClick={() => reOrder(index - 1)}
        disabled={index <= 0}
      >
        <ArrowUpCircle />
      </IconButtonWithTooltip>
      <IconButtonWithTooltip
        label="ra.action.move_down"
        onClick={() => reOrder(index + 1)}
        disabled={index >= total - 1}
      >
        <ArrowDownCircle />
      </IconButtonWithTooltip>
    </span>
  );
}

/**
 * A button to remove a single item from a SimpleFormIterator.
 *
 * @example
 * <SimpleFormIterator removeButton={<RemoveItemButton />}>...</SimpleFormIterator>
 */
export function RemoveItemButton(props: IteratorButtonProps) {
  const { remove, index } = useSimpleFormIteratorItem();
  const { source } = useSimpleFormIterator();
  const { className, ...rest } = props;

  return (
    <IconButtonWithTooltip
      label="ra.action.remove"
      colorPalette="red"
      onClick={() => remove()}
      className={cx(
        'button-remove',
        `button-remove-${source}-${index}`,
        className
      )}
      {...rest}
    >
      <XCircle />
    </IconButtonWithTooltip>
  );
}

const defaultRemoveItemButton = <RemoveItemButton />;
const defaultReOrderButtons = <ReOrderButtons />;

/**
 * A single item in a SimpleFormIterator list with its input fields and action buttons (remove, reorder).
 */
export function SimpleFormIteratorItem(props: SimpleFormIteratorItemProps) {
  const {
    children,
    disabled,
    disableReordering,
    disableRemove,
    getItemLabel,
    index,
    inline,
    removeButton = defaultRemoveItemButton,
    reOrderButtons = defaultReOrderButtons,
    ref,
  } = props;
  const resource = useResourceContext(props);
  if (resource === undefined) {
    throw new Error(
      'SimpleFormIteratorItem must be used in a ResourceContextProvider or be passed a resource prop.'
    );
  }
  const record = useRecordContext(props);
  if (record === undefined) {
    throw new Error(
      'SimpleFormIteratorItem must be used in a RecordContextProvider.'
    );
  }
  // disableRemove may be a function deciding per record whether this item can be removed.
  const isRemoveDisabled =
    typeof disableRemove === 'function'
      ? disableRemove(record)
      : disableRemove === true;

  const label =
    typeof getItemLabel === 'function' ? getItemLabel(index) : getItemLabel;

  return (
    <SimpleFormIteratorItemBase {...props}>
      <li ref={ref} className={item}>
        {label !== undefined && label !== false && label !== true && (
          <p className={itemLabel}>{label}</p>
        )}
        <div className={cx(inputs, inline === true ? inlineInputs : undefined)}>
          {children}
        </div>
        {disabled !== true && (
          <div className={cx('simple-form-iterator-item-actions', actions)}>
            {disableReordering !== true && reOrderButtons}
            {!isRemoveDisabled && removeButton}
          </div>
        )}
      </li>
    </SimpleFormIteratorItemBase>
  );
}

/**
 * A button to add new items to a SimpleFormIterator, with the item's default values.
 *
 * @example
 * <SimpleFormIterator addButton={<AddItemButton />}>...</SimpleFormIterator>
 */
export function AddItemButton(props: IteratorButtonProps) {
  const { add, source } = useSimpleFormIterator();
  const { className, ...rest } = props;
  return (
    <IconButtonWithTooltip
      label="ra.action.add"
      onClick={() => add()}
      className={cx('button-add', `button-add-${source}`, className)}
      {...rest}
    >
      <PlusCircle />
    </IconButtonWithTooltip>
  );
}

/**
 * A button to clear all items from a SimpleFormIterator, after confirmation.
 */
export function ClearArrayButton(props: IteratorButtonProps) {
  return (
    <IconButtonWithTooltip
      label="ra.action.clear_array_input"
      colorPalette="red"
      {...props}
    >
      <Trash />
    </IconButtonWithTooltip>
  );
}

export function SimpleFormIteratorClearButton({
  className,
  disableClear,
  disableRemove,
}: SimpleFormIteratorClearButtonProp) {
  const translate = useTranslate();
  const [confirmIsOpen, setConfirmIsOpen] = useState(false);
  const { clear, total } = useSimpleFormIterator();

  if (total === 0 || disableClear === true || disableRemove === true) {
    return null;
  }

  return (
    <>
      <Confirm
        isOpen={confirmIsOpen}
        title={translate('ra.action.clear_array_input')}
        content={translate('ra.message.clear_array_input')}
        onConfirm={() => {
          clear();
          setConfirmIsOpen(false);
        }}
        onClose={() => setConfirmIsOpen(false)}
      />
      <ClearArrayButton
        className={className}
        onClick={() => setConfirmIsOpen(true)}
      />
    </>
  );
}

const defaultAddItemButton = <AddItemButton />;

/**
 * An array input iterator for managing dynamic lists of items in forms.
 *
 * Renders a list of form items with add, remove, and reorder controls. Use inside ArrayInput for arrays of objects or
 * scalar values. Supports inline layouts and custom buttons.
 *
 * @example
 * <ArrayInput source="authors">
 *   <SimpleFormIterator>
 *     <TextInput source="name" />
 *     <TextInput source="email" />
 *   </SimpleFormIterator>
 * </ArrayInput>
 */
export function SimpleFormIterator(props: SimpleFormIteratorProps) {
  const {
    addButton = defaultAddItemButton,
    removeButton,
    reOrderButtons,
    children,
    className,
    resource,
    disabled,
    disableAdd = false,
    disableClear,
    disableRemove = false,
    disableReordering,
    inline,
    getItemLabel = false,
  } = props;

  const finalSource = useWrappedSource('');
  if (!finalSource) {
    throw new Error(
      'SimpleFormIterator can only be called within an iterator input like ArrayInput'
    );
  }

  const { fields } = useArrayInput(props);
  const record = useRecordContext(props);
  const records: unknown = get(record, finalSource);
  const getArrayInputNewItemDefaults = useGetArrayInputNewItemDefaults(fields);
  const getItemDefaults = (itemValue: unknown) =>
    itemValue ?? getArrayInputNewItemDefaults(children);

  return (
    <SimpleFormIteratorBase getItemDefaults={getItemDefaults} {...props}>
      <div
        className={cx(
          iterator,
          disabled === true ? 'disabled' : undefined,
          className
        )}
      >
        <ul className={list}>
          {fields.map((member, index) => (
            <RecordContextProvider
              key={member.id}
              value={
                (Array.isArray(records) ? records[index] : undefined) ?? {}
              }
            >
              <SimpleFormIteratorItem
                disabled={disabled}
                disableRemove={disableRemove}
                disableReordering={disableReordering}
                fields={fields}
                getItemLabel={getItemLabel}
                index={index}
                removeButton={removeButton}
                reOrderButtons={reOrderButtons}
                resource={resource}
                inline={inline}
              >
                {children}
              </SimpleFormIteratorItem>
            </RecordContextProvider>
          ))}
        </ul>
        {disabled !== true &&
          !(
            disableAdd &&
            (disableClear === true || disableRemove !== false)
          ) && (
            <div className={toolbar}>
              {!disableAdd && addButton}
              {fields.length > 0 &&
                disableClear !== true &&
                disableRemove === false && <SimpleFormIteratorClearButton />}
            </div>
          )}
      </div>
    </SimpleFormIteratorBase>
  );
}

export interface SimpleFormIteratorProps extends Partial<UseFieldArrayReturn> {
  addButton?: ReactElement;
  children?: ReactElement | Array<ReactElement>;
  className?: string;
  readOnly?: boolean;
  disabled?: boolean;
  disableAdd?: boolean;
  disableClear?: boolean;
  disableRemove?: boolean | SimpleFormIteratorDisableRemoveFunction;
  disableReordering?: boolean;
  fullWidth?: boolean;
  getItemLabel?: boolean | GetItemLabelFunc;
  inline?: boolean;
  meta?: {
    // the type defined in FieldArrayRenderProps says error is boolean, which is wrong.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- see above
    error?: any;
    submitFailed?: boolean;
  };
  record?: RaRecord;
  removeButton?: ReactElement;
  reOrderButtons?: ReactElement;
  resource?: string;
  source?: string;
}

export interface SimpleFormIteratorItemProps extends SimpleFormIteratorItemBaseProps {
  disabled?: boolean;
  disableRemove?: boolean | SimpleFormIteratorDisableRemoveFunction;
  disableReordering?: boolean;
  getItemLabel?: boolean | GetItemLabelFunc;
  inline?: boolean;
  removeButton?: ReactElement;
  reOrderButtons?: ReactElement;
  ref?: Ref<HTMLLIElement>;
}

type IteratorButtonProps = Omit<ComponentProps<'button'>, 'color' | 'children'>;

export interface SimpleFormIteratorClearButtonProp {
  className?: string;
  disableClear?: boolean;
  disableRemove?: boolean | SimpleFormIteratorDisableRemoveFunction;
}
