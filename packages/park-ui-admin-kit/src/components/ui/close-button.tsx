// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/close-button.tsx`, MIT.
import { XIcon } from 'lucide-react';
import { useTranslate } from 'ra-core';
import { type ButtonProps, IconButton } from './button';

export function CloseButton({ children, ...props }: ButtonProps) {
  const translate = useTranslate();
  return (
    <IconButton
      variant="plain"
      colorPalette="gray"
      aria-label={translate('ra.action.close', { _: 'Close' })}
      {...props}
    >
      {children ?? <XIcon />}
    </IconButton>
  );
}
