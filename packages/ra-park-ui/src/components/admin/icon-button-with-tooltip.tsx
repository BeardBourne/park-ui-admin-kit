// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { useTranslate } from 'ra-core';
import { type MouseEvent, type ReactNode, useState } from 'react';
import { IconButton, type ButtonProps } from '../ui/button';
import { Tooltip } from '../ui/tooltip';

/**
 * A Button with a tooltip which ensures the tooltip is closed on click to avoid ghost tooltips
 * when the button position changes.
 */
export function IconButtonWithTooltip({
  label,
  onClick,
  children,
  disabled,
  ...props
}: IconButtonWithTooltipProps) {
  const translate = useTranslate();
  const [open, setOpen] = useState(false);
  const translatedLabel =
    typeof label === 'string' ? translate(label, { _: label }) : label;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    setOpen(false);
    onClick?.(event);
  };

  return (
    <Tooltip
      open={open}
      onOpenChange={(details) => setOpen(details.open)}
      content={translatedLabel}
    >
      <IconButton
        type="button"
        variant="plain"
        colorPalette="gray"
        aria-label={
          typeof translatedLabel === 'string' ? translatedLabel : undefined
        }
        onClick={handleClick}
        disabled={disabled}
        {...props}
      >
        {children}
      </IconButton>
    </Tooltip>
  );
}

export interface IconButtonWithTooltipProps extends Omit<
  ButtonProps,
  'children'
> {
  label: ReactNode;
  children: ReactNode;
}
