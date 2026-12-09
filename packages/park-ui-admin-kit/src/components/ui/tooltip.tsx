// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/tooltip.tsx`, MIT.
import { Portal } from '@ark-ui/react/portal';
import { Tooltip as ArkTooltip } from '@ark-ui/react/tooltip';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { tooltip } from 'park-ui-admin-kit/recipes';
import type { ComponentProps, ReactNode, RefObject } from 'react';

const { withRootProvider, withContext } = createSlotRecipeContext(tooltip);

const Root = withRootProvider(ArkTooltip.Root, {
  defaultProps: { unmountOnExit: true, lazyMount: true },
});
const Arrow = withContext(ArkTooltip.Arrow, 'arrow');
const ArrowTip = withContext(ArkTooltip.ArrowTip, 'arrowTip');
const Content = withContext(ArkTooltip.Content, 'content');
const Positioner = withContext(ArkTooltip.Positioner, 'positioner');
const Trigger = withContext(ArkTooltip.Trigger, 'trigger');

type TooltipProps = Omit<ComponentProps<typeof Root>, 'content'> & {
  showArrow?: boolean;
  portalled?: boolean;
  portalRef?: RefObject<HTMLElement | null>;
  children: ReactNode;
  content: ReactNode;
  contentProps?: ComponentProps<typeof Content>;
  disabled?: boolean;
};

export function Tooltip({
  showArrow,
  children,
  disabled,
  portalled = true,
  content,
  contentProps,
  portalRef,
  ...rootProps
}: TooltipProps) {
  return disabled ? (
    children
  ) : (
    <Root {...rootProps}>
      <Trigger asChild>{children}</Trigger>
      <Portal disabled={!portalled} container={portalRef}>
        <Positioner>
          <Content {...contentProps}>
            {showArrow ? (
              <Arrow>
                <ArrowTip />
              </Arrow>
            ) : null}
            {content}
          </Content>
        </Positioner>
      </Portal>
    </Root>
  );
}
