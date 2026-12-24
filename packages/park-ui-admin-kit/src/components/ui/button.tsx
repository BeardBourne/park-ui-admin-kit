// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/button.tsx`, MIT.
import { ark } from '@ark-ui/react/factory';
import { css } from 'park-ui-admin-kit/css';
import { styled } from 'park-ui-admin-kit/jsx';
import { button } from 'park-ui-admin-kit/recipes';
import { LoaderCircle } from 'lucide-react';
import type { ComponentProps, MouseEvent } from 'react';

const BaseButton = styled(ark.button, button, {
  defaultProps: { type: 'button' },
});

export type ButtonProps = ComponentProps<typeof BaseButton> & {
  /**
   * What the button started is under way: a spinner covers the label, which keeps its room and stays the button's
   * name, and pressing again does nothing. The button keeps the keyboard's focus, which `disabled` would drop.
   */
  loading?: boolean;
};

const hiddenLabel = css({
  alignItems: 'center',
  display: 'inline-flex',
  gap: 'inherit',
  opacity: '0',
});
const spinner = css({
  alignItems: 'center',
  display: 'flex',
  inset: '0',
  justifyContent: 'center',
  position: 'absolute',
});
const spin = css({ animation: 'spin' });

// Not only the click: a submit button would send its form once more.
const ignorePress = (event: MouseEvent) => event.preventDefault();

export function Button({ loading = false, children, ...props }: ButtonProps) {
  return loading ? (
    <BaseButton {...props} aria-busy aria-disabled onClick={ignorePress}>
      {props.asChild === true ? (
        children
      ) : (
        <>
          <span className={hiddenLabel}>{children}</span>
          <span aria-hidden="true" className={spinner}>
            <LoaderCircle className={spin} />
          </span>
        </>
      )}
    </BaseButton>
  ) : (
    <BaseButton {...props}>{children}</BaseButton>
  );
}

/** A square button that holds only an icon; give it an `aria-label`. */
export function IconButton(props: ButtonProps) {
  return <Button px="0" py="0" {...props} />;
}

export const buttonVariants = button;
