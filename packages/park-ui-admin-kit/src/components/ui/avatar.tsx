// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/avatar.tsx`, MIT.
import { Avatar } from '@ark-ui/react/avatar';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { avatar } from 'park-ui-admin-kit/recipes';
import { UserIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

const { withProvider, withContext } = createSlotRecipeContext(avatar);

export const Root = withProvider(Avatar.Root, 'root');
export const Image = withContext(Avatar.Image, 'image', {
  defaultProps: { draggable: 'false', referrerPolicy: 'no-referrer' },
});

const StyledFallback = withContext(Avatar.Fallback, 'fallback');

const getInitials = (name: string) => {
  const names = name.trim().split(' ');
  const first = names[0] ?? '';
  const last = names.length > 1 ? (names.at(-1) ?? '') : '';
  return first && last
    ? `${first.charAt(0)}${last.charAt(0)}`
    : first.charAt(0);
};

type FallbackProps = ComponentProps<typeof StyledFallback> & {
  /** The name to derive the initials from. Without it, the fallback shows a generic icon. */
  name?: string | undefined;
};

export function Fallback({ name, children, asChild, ...props }: FallbackProps) {
  return (
    <StyledFallback asChild={asChild} {...props}>
      {children !== undefined || asChild ? (
        children
      ) : name !== undefined && name !== '' ? (
        getInitials(name)
      ) : (
        <UserIcon />
      )}
    </StyledFallback>
  );
}
