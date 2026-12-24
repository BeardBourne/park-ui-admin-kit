// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/checkbox.tsx`, MIT.
import { Checkbox, useCheckboxContext } from '@ark-ui/react/checkbox';
import { createSlotRecipeContext, styled } from 'park-ui-admin-kit/jsx';
import { checkbox } from 'park-ui-admin-kit/recipes';
import type { HTMLStyledProps } from 'park-ui-admin-kit/types';

const { withProvider, withContext } = createSlotRecipeContext(checkbox);

export const Root = withProvider(Checkbox.Root, 'root');
export const Control = withContext(Checkbox.Control, 'control');
export const Label = withContext(Checkbox.Label, 'label');
export const { HiddenInput } = Checkbox;

export function Indicator(props: HTMLStyledProps<'svg'>) {
  const { indeterminate, checked } = useCheckboxContext();
  return (
    <Checkbox.Indicator indeterminate={indeterminate} asChild>
      <styled.svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3px"
        strokeLinecap="round"
        strokeLinejoin="round"
        // Decorative: the checkbox's own label names it, and its state comes from the input.
        aria-hidden
        focusable="false"
        {...props}
      >
        {indeterminate ? (
          <path d="M5 12h14" />
        ) : checked ? (
          <path d="M20 6 9 17l-5-5" />
        ) : null}
      </styled.svg>
    </Checkbox.Indicator>
  );
}
