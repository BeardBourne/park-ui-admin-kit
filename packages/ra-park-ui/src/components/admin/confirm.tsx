// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { Portal } from '@ark-ui/react/portal';
import { AlertCircle, CheckCircle } from 'lucide-react';
import { useTranslate } from 'ra-core';
import type {
  ComponentType,
  MouseEvent,
  MouseEventHandler,
  ReactNode,
} from 'react';
import { Button } from '../ui/button';
import { CloseButton } from '../ui/close-button';
import * as Dialog from '../ui/dialog';

export function Confirm(props: ConfirmProps) {
  const {
    className,
    isOpen = false,
    loading,
    title,
    content,
    cancel = 'ra.action.cancel',
    confirm = 'ra.action.confirm',
    confirmColor = 'primary',
    ConfirmIcon = CheckCircle,
    CancelIcon = AlertCircle,
    onClose,
    onConfirm,
    titleTranslateOptions = {},
    contentTranslateOptions = {},
  } = props;

  const translate = useTranslate();

  const handleConfirm = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onConfirm(e);
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={() => onClose()}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content
            className={className}
            onClick={(e) => e.stopPropagation()}
          >
            <Dialog.Header>
              <Dialog.Title>
                {typeof title === 'string'
                  ? translate(title, { _: title, ...titleTranslateOptions })
                  : title}
              </Dialog.Title>
              {typeof content === 'string' ? (
                <Dialog.Description>
                  {translate(content, {
                    _: content,
                    ...contentTranslateOptions,
                  })}
                </Dialog.Description>
              ) : (
                content
              )}
            </Dialog.Header>
            <Dialog.Footer>
              <Button
                variant="plain"
                colorPalette="gray"
                disabled={loading}
                onClick={onClose}
              >
                <CancelIcon />
                {translate(cancel, { _: cancel })}
              </Button>
              <Button
                disabled={loading}
                onClick={handleConfirm}
                colorPalette={confirmColor === 'warning' ? 'red' : undefined}
              >
                <ConfirmIcon />
                {translate(confirm, { _: confirm })}
              </Button>
            </Dialog.Footer>
            <Dialog.CloseTrigger asChild>
              <CloseButton />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

export interface ConfirmProps {
  cancel?: string;
  className?: string;
  confirm?: string;
  confirmColor?: 'primary' | 'warning';
  ConfirmIcon?: ComponentType;
  CancelIcon?: ComponentType;
  content?: ReactNode;
  isOpen?: boolean;
  loading?: boolean;
  onClose: () => void;
  onConfirm: MouseEventHandler;
  title: ReactNode;
  /**
   * @deprecated use `titleTranslateOptions` and `contentTranslateOptions` instead
   */
  translateOptions?: object;
  titleTranslateOptions?: object;
  contentTranslateOptions?: object;
}
