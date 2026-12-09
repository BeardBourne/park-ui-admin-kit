import { Portal } from '@ark-ui/react/portal';
import { css } from 'park-ui-admin-kit/css';
import { useRecordDialog } from '../../core';
import { useTranslate } from 'ra-core';
import type { ComponentProps, ReactNode } from 'react';
import { CloseButton } from '../ui/close-button';
import * as Dialog from '../ui/dialog';
import { Spinner } from './spinner';

// Leaves room for the close button, which the recipe pins to the top right corner.
const headerClass = css({
  alignItems: 'center',
  flexDirection: 'row',
  gap: '2',
  justifyContent: 'space-between',
  pe: '12',
});

// SimpleForm's sticky toolbar fades into the page canvas; in a dialog it has to fade into the dialog's surface, and
// the dialog's own padding replaces the toolbar's bottom padding.
const bodyClass = css({
  alignItems: 'stretch',
  '& form > [role=toolbar]': {
    background:
      'linear-gradient(to bottom, transparent, {colors.gray.surface.bg} 10%)',
    pb: '0',
  },
});

/** @package */
export type RecordDialogViewProps = {
  /** Replaces ra-core's page title for the record (`ra.page.create` / `edit` / `show`). A string is translated. */
  title?: ReactNode;
  /** Shown in the header, next to the title. */
  actions?: ReactNode;
  size?: ComponentProps<typeof Dialog.Root>['size'];
  className?: string;
};

/**
 * Park UI dialog chrome for the record dialogs of the core: opens and closes with the enclosing base.
 *
 * @package
 */
export function RecordDialogFrame({
  title,
  actions,
  size = 'lg',
  className,
  isPending,
  children,
}: RecordDialogViewProps & { isPending: boolean; children: ReactNode }) {
  const translate = useTranslate();
  const dialog =
    useRecordDialog() ??
    ((): never => {
      throw new Error(
        'RecordDialogFrame must be used inside CreateDialogBase, EditDialogBase or ShowDialogBase'
      );
    })();
  return (
    <Dialog.Root
      open={dialog.isOpen}
      onOpenChange={({ open }) => {
        if (!open) {
          dialog.close();
        }
      }}
      onExitComplete={dialog.onExitComplete}
      size={size}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content className={className}>
            <Dialog.Header className={headerClass}>
              <Dialog.Title>
                {typeof title === 'string'
                  ? translate(title, { _: title })
                  : title}
              </Dialog.Title>
              {actions}
            </Dialog.Header>
            <Dialog.Body className={bodyClass}>
              {isPending ? <Spinner /> : children}
            </Dialog.Body>
            <Dialog.CloseTrigger asChild>
              <CloseButton aria-label={translate('ra.action.close')} />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
