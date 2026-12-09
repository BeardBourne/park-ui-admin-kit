// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { Portal } from '@ark-ui/react/portal';
import { ArrowUpDown, ChevronDown } from 'lucide-react';
import {
  type SortPayload,
  useListSortContext,
  useResourceContext,
  useTranslate,
  useTranslateLabel,
} from 'ra-core';
import type { ReactNode } from 'react';
import { useIsMobile } from '../../hooks/use-mobile';
import { Button, type ButtonProps, IconButton } from '../ui/button';
import * as Menu from '../ui/menu';
import { Tooltip } from '../ui/tooltip';

const defaultIcon = <ArrowUpDown />;

const inverseOrder: Record<SortPayload['order'], SortPayload['order']> = {
  ASC: 'DESC',
  DESC: 'ASC',
};

/**
 * A button that opens a dropdown menu to change list sorting.
 *
 * Displays the current sort field and order, and toggles between ASC and DESC when picking the same field again.
 */
export function SortButton(props: SortButtonProps) {
  const {
    fields,
    label = 'ra.sort.sort_by',
    icon = defaultIcon,
    resource: _resource,
    ...rest
  } = props;
  const resource = useResourceContext(props);
  const { sort, setSort } = useListSortContext();
  const translate = useTranslate();
  const translateLabel = useTranslateLabel();
  const isMobile = useIsMobile();

  const nextOrder = (field: string) =>
    field === sort.field ? inverseOrder[sort.order] : 'ASC';

  const fieldLabel = translateLabel({ resource, source: sort.field });
  const translationOptions = {
    field: fieldLabel,
    field_lower_first:
      typeof fieldLabel === 'string'
        ? fieldLabel.charAt(0).toLowerCase() + fieldLabel.slice(1)
        : undefined,
    order: translate(`ra.sort.${sort.order}`),
  };
  const buttonLabel = translate(`resources.${resource}.action.sort_by`, {
    ...translationOptions,
    _: translate(label, { ...translationOptions, _: label }),
  });

  return (
    <Menu.Root positioning={{ placement: 'bottom-start' }}>
      {isMobile ? (
        <Tooltip content={buttonLabel}>
          <Menu.Trigger asChild>
            <IconButton variant="outline" aria-label={buttonLabel} {...rest}>
              {icon}
            </IconButton>
          </Menu.Trigger>
        </Tooltip>
      ) : (
        <Menu.Trigger asChild>
          <Button variant="outline" {...rest}>
            {icon}
            {buttonLabel}
            <ChevronDown />
          </Button>
        </Menu.Trigger>
      )}
      <Portal>
        <Menu.Positioner>
          <Menu.Content>
            {fields.map((field) => (
              <Menu.Item
                key={field}
                value={field}
                onSelect={() => setSort({ field, order: nextOrder(field) })}
              >
                {translateLabel({ resource, source: field })}{' '}
                {translate(`ra.sort.${nextOrder(field)}`)}
              </Menu.Item>
            ))}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}

export interface SortButtonProps extends ButtonProps {
  fields: Array<string>;
  icon?: ReactNode;
  label?: string;
  resource?: string;
}
