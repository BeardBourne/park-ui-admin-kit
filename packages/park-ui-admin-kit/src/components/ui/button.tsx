// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/button.tsx`, MIT.
import { ark } from '@ark-ui/react/factory';
import { styled } from 'park-ui-admin-kit/jsx';
import { button } from 'park-ui-admin-kit/recipes';
import type { ComponentProps } from 'react';

export const Button = styled(ark.button, button, {
  defaultProps: { type: 'button' },
});

export type ButtonProps = ComponentProps<typeof Button>;

/** A square button that holds only an icon; give it an `aria-label`. */
export function IconButton(props: ButtonProps) {
  return <Button px="0" py="0" {...props} />;
}

export const buttonVariants = button;
