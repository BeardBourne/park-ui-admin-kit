import { Portal } from '@ark-ui/react/portal';
import { css } from 'park-ui-admin-kit/css';
import { EllipsisIcon } from 'lucide-react';
import { useTranslate } from 'ra-core';
import type { MouseEvent, ReactNode } from 'react';
import { type ButtonProps, IconButton } from '../ui/button';
import * as Menu from '../ui/menu';

const stopClicksClass = css({ display: 'contents' });
const stopPropagation = (event: MouseEvent) => event.stopPropagation();

/**
 * A record's actions in a 「⋯」 menu: a `DataTable` row's (clicks on the button and its items never reach the row's
 * `rowClick`), or the rarer ones of `RecordHeader`. Renders nothing without items.
 *
 * The menu unmounts its items when it closes, so a dialog an item opens must live outside it: run the item's action
 * with `useRecordAction` and render `RecordActionDialogs` beside the menu.
 *
 * @example
 * const remove = useRecordAction({ action: … });
 * <RecordMenu items={[{ value: 'remove', label: 'Remove', onSelect: () => remove.start(record) }]} />
 * <RecordActionDialogs action={remove} confirmTitle="Remove?" />
 */
export function RecordMenu({
  items,
  variant = 'outline',
  label,
}: RecordMenuProps) {
  const translate = useTranslate();
  return items.length === 0 ? null : (
    <span
      role="presentation"
      className={stopClicksClass}
      onClick={stopPropagation}
    >
      <Menu.Root positioning={{ placement: 'bottom-end' }}>
        <Menu.Trigger asChild>
          <IconButton
            variant={variant}
            aria-label={
              label === undefined
                ? translate('ra.action.open_menu', { _: 'Open menu' })
                : translate(label, { _: label })
            }
          >
            <EllipsisIcon />
          </IconButton>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content>
              {items.map(({ value, label: itemLabel, onSelect, disabled }) => (
                <Menu.Item
                  key={value}
                  value={value}
                  onSelect={onSelect}
                  disabled={disabled}
                >
                  {typeof itemLabel === 'string'
                    ? translate(itemLabel, { _: itemLabel })
                    : itemLabel}
                </Menu.Item>
              ))}
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </span>
  );
}

export interface RecordMenuItem {
  value: string;
  /** A translation key or the text itself, or any element. */
  label: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
}

export interface RecordMenuProps {
  items: ReadonlyArray<RecordMenuItem>;
  /** The `button` recipe's variant of the 「⋯」 button, e.g. `plain` in a table row. */
  variant?: ButtonProps['variant'];
  /** The button's accessible name: a translation key or text; `ra.action.open_menu` by default. */
  label?: string;
}
