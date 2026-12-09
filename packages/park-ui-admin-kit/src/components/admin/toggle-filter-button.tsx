// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument -- ra-core's list context types filter values as any */
import { css, cx } from 'park-ui-admin-kit/css';
import { omit, pickBy } from 'es-toolkit';
// compat: lodash `matches` semantics (deep partial match), which es-toolkit's root barrel has no equivalent for.
import { isMatch } from 'es-toolkit/compat';
import { CircleX } from 'lucide-react';
import { useListContext, useTranslate } from 'ra-core';
import type { ReactElement } from 'react';
import { Button, type ButtonProps } from '../ui/button';

const toggle = css({
  alignItems: 'center',
  display: 'flex',
  flexDirection: 'row',
  gap: '2',
  justifyContent: 'space-between',
  px: '2.5',
});

const selectedIcon = css({ opacity: '0.5' });

type FilterValues = Record<string, unknown>;

const definedValues = (value: FilterValues) =>
  pickBy(value, (val) => val !== undefined);

const getIsSelected = (value: FilterValues, filters: FilterValues) =>
  isMatch(filters, definedValues(value));

const toggleFilter = (value: FilterValues, filters: FilterValues) =>
  getIsSelected(value, filters)
    ? omit(filters, Object.keys(value))
    : { ...filters, ...value };

/**
 * A button that toggles a specific filter value on/off.
 *
 * Applies or removes a filter when clicked, and shows a close icon while the filter is active. Useful for quick
 * filter presets like status or category. Sized to its content; a caller that wants it to fill a filter sidebar
 * passes a width through `className`.
 */
export function ToggleFilterButton({
  label,
  size = 'sm',
  value,
  className,
}: ToggleFilterButtonProps) {
  const { filterValues, setFilters } = useListContext();
  const translate = useTranslate();
  const isSelected = getIsSelected(value, filterValues);
  return (
    <Button
      variant={isSelected ? 'subtle' : 'plain'}
      colorPalette={isSelected ? undefined : 'gray'}
      onClick={() => setFilters(toggleFilter(value, filterValues))}
      className={cx(toggle, className)}
      size={size}
    >
      {typeof label === 'string' ? translate(label, { _: label }) : label}
      {isSelected && <CircleX className={selectedIcon} />}
    </Button>
  );
}

export interface ToggleFilterButtonProps {
  label: ReactElement | string;
  value: FilterValues;
  className?: string;
  size?: ButtonProps['size'];
}
