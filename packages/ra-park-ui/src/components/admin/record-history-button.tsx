import { Portal } from '@ark-ui/react/portal';
import { History } from 'lucide-react';
import { useTranslate } from 'ra-core';
import { useState } from 'react';
import { Button, type ButtonProps } from '../ui/button';
import { CloseButton } from '../ui/close-button';
import * as Drawer from '../ui/drawer';
import { RecordHistory, type RecordHistoryProps } from './record-history';

/** Opens the record's history in a drawer, for pages with no room for it beside the form. */
export function RecordHistoryButton({
  label = 'ra_park_ui.history.title',
  size,
  variant = 'outline',
  ...historyProps
}: RecordHistoryButtonProps) {
  const translate = useTranslate();
  const [isOpen, setOpen] = useState(false);
  const title = translate(label, { _: 'History' });

  return (
    <>
      <Button size={size} variant={variant} onClick={() => setOpen(true)}>
        <History />
        {title}
      </Button>
      <Drawer.Root
        open={isOpen}
        onOpenChange={({ open }) => setOpen(open)}
        size="md"
      >
        <Portal>
          <Drawer.Backdrop />
          <Drawer.Positioner>
            <Drawer.Content>
              <Drawer.Header>
                <Drawer.Title>{title}</Drawer.Title>
              </Drawer.Header>
              <Drawer.Body>
                <RecordHistory {...historyProps} title={false} />
              </Drawer.Body>
              <Drawer.CloseTrigger asChild>
                <CloseButton />
              </Drawer.CloseTrigger>
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
    </>
  );
}

export interface RecordHistoryButtonProps extends Omit<
  RecordHistoryProps,
  'title'
> {
  label?: string;
  size?: ButtonProps['size'];
  variant?: ButtonProps['variant'];
}
