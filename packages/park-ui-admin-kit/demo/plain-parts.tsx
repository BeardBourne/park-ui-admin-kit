import { useListCollection } from '@ark-ui/react/collection';
import { useFilter } from '@ark-ui/react/locale';
import { Portal } from '@ark-ui/react/portal';
import type { ReactNode } from 'react';
import {
  Button,
  CloseButton,
  Combobox,
  Dialog,
  Menu,
  Select,
  Tooltip,
} from '../src/components/ui';

// The plain parts of `park-ui-admin-kit/ui` in a dialog, and in a dialog opened from it: their lists and tooltips open above both.
const rooms = ['Harbor room', 'Garden room', 'Library'];

function RoomSelect() {
  const { collection } = useListCollection({ initialItems: rooms });
  return (
    <Select.Root collection={collection}>
      <Select.Label>Room</Select.Label>
      <Select.Control>
        <Select.Trigger>
          <Select.ValueText placeholder="Choose a room" />
          <Select.Indicator />
        </Select.Trigger>
      </Select.Control>
      <Portal>
        <Select.Positioner>
          <Select.Content>
            {collection.items.map((room) => (
              <Select.Item key={room} item={room}>
                <Select.ItemText>{room}</Select.ItemText>
                <Select.ItemIndicator />
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Positioner>
      </Portal>
      <Select.HiddenSelect />
    </Select.Root>
  );
}

function RoomCombobox() {
  const { contains } = useFilter({ sensitivity: 'base' });
  const { collection, filter } = useListCollection({
    initialItems: rooms,
    filter: contains,
  });
  return (
    <Combobox.Root
      collection={collection}
      onInputValueChange={({ inputValue }) => filter(inputValue)}
    >
      <Combobox.Label>Second choice</Combobox.Label>
      <Combobox.Control>
        <Combobox.Input placeholder="Type to search" />
        <Combobox.IndicatorGroup>
          <Combobox.Trigger />
        </Combobox.IndicatorGroup>
      </Combobox.Control>
      <Portal>
        <Combobox.Positioner>
          <Combobox.Content>
            {collection.items.map((room) => (
              <Combobox.Item key={room} item={room}>
                <Combobox.ItemText>{room}</Combobox.ItemText>
                <Combobox.ItemIndicator />
              </Combobox.Item>
            ))}
          </Combobox.Content>
        </Combobox.Positioner>
      </Portal>
    </Combobox.Root>
  );
}

function MoreMenu() {
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <Button variant="outline">More</Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content>
            <Menu.Item value="copy">Copy the booking</Menu.Item>
            <Menu.Item value="print">Print it</Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}

function BookingDialog({
  label,
  title,
  children,
}: {
  label: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button variant="outline">{label}</Button>
      </Dialog.Trigger>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>{title}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body gap="4">
              <RoomSelect />
              <RoomCombobox />
            </Dialog.Body>
            <Dialog.Footer>
              {children}
              <MoreMenu />
              <Tooltip content="Nothing is booked in the demo">
                <Button>Book</Button>
              </Tooltip>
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

export function PlainPartsButton() {
  return (
    <BookingDialog label="Book a room" title="Book a room">
      <BookingDialog label="Another room" title="Book another room" />
    </BookingDialog>
  );
}
