// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/toast.tsx`, MIT.
import { ark } from '@ark-ui/react/factory';
import { Portal } from '@ark-ui/react/portal';
import {
  Toaster as ArkToaster,
  createToaster,
  Toast,
  useToastContext,
} from '@ark-ui/react/toast';
import {
  createSlotRecipeContext,
  Stack,
  styled,
} from 'park-ui-admin-kit/jsx';
import { icon, toast } from 'park-ui-admin-kit/recipes';
import { CheckCircleIcon, CircleAlertIcon, CircleXIcon } from 'lucide-react';
import { useTranslate } from 'ra-core';
import type { ReactNode } from 'react';
import { isEmptyNode } from '../../lib/isEmptyNode';
import { CloseButton } from './close-button';

const { withProvider, withContext } = createSlotRecipeContext(toast);

const Root = withProvider(Toast.Root, 'root');
const Title = withContext(Toast.Title, 'title');
const Description = withContext(Toast.Description, 'description');
const ActionTrigger = withContext(Toast.ActionTrigger, 'actionTrigger');
const CloseTrigger = withContext(Toast.CloseTrigger, 'closeTrigger');
const StyledToaster = styled(ArkToaster);
// Park UI's `icon.tsx`.
const Icon = styled(ark.svg, icon, { defaultProps: { asChild: true } });

const iconMap: Partial<Record<string, ReactNode>> = {
  warning: <CircleAlertIcon />,
  success: <CheckCircleIcon />,
  error: <CircleXIcon />,
};

// Park UI shows a spinner for `loading` toasts; ra-core never creates one, so that branch is left out.
function Indicator() {
  const { type } = useToastContext();
  const statusIcon = iconMap[type];
  return statusIcon === undefined ? null : (
    <Icon data-type={type}>{statusIcon}</Icon>
  );
}

/**
 * The store of the toasts `Notification` shows. It is module-level and keeps at most 5 at a time, so a test run that
 * shares modules across files (`isolate: false`) clears it after each test: `toaster.remove()`.
 */
export const toaster = createToaster({
  placement: 'bottom-end',
  pauseOnPageIdle: true,
  overlap: true,
  max: 5,
});

export function Toaster() {
  const translate = useTranslate();
  return (
    <Portal>
      <StyledToaster
        toaster={toaster}
        aria-label={translate('ra_park_ui.layout.notifications', {
          _: 'Notifications',
        })}
        insetInline={{ mdDown: '4' }}
      >
        {(options) => (
          <Root>
            <Indicator />
            <Stack gap="3" alignItems="start">
              <Stack gap="1">
                {isEmptyNode(options.title) ? null : (
                  <Title>{options.title}</Title>
                )}
                {isEmptyNode(options.description) ? null : (
                  <Description>{options.description}</Description>
                )}
              </Stack>
              {options.action ? (
                <ActionTrigger>{options.action.label}</ActionTrigger>
              ) : null}
            </Stack>
            {options.closable ? (
              <CloseTrigger asChild>
                {/* Ark names it in English, which only a name given here goes before. */}
                <CloseButton
                  size="sm"
                  aria-label={translate('ra.action.close', { _: 'Close' })}
                />
              </CloseTrigger>
            ) : null}
          </Root>
        )}
      </StyledToaster>
    </Portal>
  );
}
