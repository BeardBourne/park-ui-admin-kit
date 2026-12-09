// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/close-button.tsx`, MIT.
import { XIcon } from 'lucide-react';
import { type ButtonProps, IconButton } from './button';

export function CloseButton({ children, ...props }: ButtonProps) {
  return (
    <IconButton
      variant="plain"
      colorPalette="gray"
      aria-label="Close"
      {...props}
    >
      {children ?? <XIcon />}
    </IconButton>
  );
}
