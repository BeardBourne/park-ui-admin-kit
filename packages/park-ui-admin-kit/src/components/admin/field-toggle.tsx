// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css } from 'park-ui-admin-kit/css';
import { GripVertical } from 'lucide-react';
import { FieldTitle, useResourceContext } from 'ra-core';
import {
  type DragEvent as ReactDragEvent,
  type ReactNode,
  useRef,
} from 'react';
import * as Switch from '../ui/switch';

const item = css({
  alignItems: 'center',
  display: 'flex',
  justifyContent: 'space-between',
  py: '1',
  '&[data-drag-active=true]': {
    bg: 'transparent',
    color: 'transparent',
    outline: '1px solid',
    outlineColor: 'border',
  },
});

const dragIcon = css({ boxSize: '4', color: 'fg.muted', cursor: 'move' });

type Point = { x: number; y: number };

/** The list item under the pointer. */
const listItemAt = (point: Point) =>
  document.elementFromPoint(point.x, point.y)?.closest('li') ?? null;

const handleDragOver = (event: ReactDragEvent<HTMLLIElement>) => {
  event.preventDefault();
  const { dataTransfer } = event;
  dataTransfer.dropEffect = 'move';
};

/**
 * A toggleable field item with drag-and-drop reordering, used by ColumnsSelector.
 *
 * Reordering uses the native Drag and Drop API and moves the DOM node while dragging, as sak does; `onMove` then
 * commits the new rank.
 */
export function FieldToggle(props: FieldToggleProps) {
  const { selected, label, onToggle, onMove, source, index } = props;
  const resource = useResourceContext();
  const dropIndex = useRef<number | null>(null);
  // Firefox reports no coordinates on `drag` events, so the pointer is tracked on the document's `dragover`.
  const pointer = useRef<Point | null>(null);
  const trackPointer = useRef((event: DragEvent) => {
    pointer.current = { x: event.clientX, y: event.clientY };
  });

  const handleDragStart = () =>
    document.addEventListener('dragover', trackPointer.current);

  const handleDrag = (event: ReactDragEvent<HTMLLIElement>) => {
    const selectedItem = event.currentTarget;
    selectedItem.dataset.dragActive = 'true';
    const list = selectedItem.closest('ul');
    const dropItem =
      pointer.current === null ? selectedItem : listItemAt(pointer.current);
    if (
      dropItem === null ||
      dropItem === selectedItem ||
      list === null ||
      dropItem.parentElement?.closest('ul') !== list
    ) {
      return;
    }
    const { index: dataIndex } = dropItem.dataset;
    if (dataIndex !== undefined) {
      dropIndex.current = Math.trunc(Number(dataIndex));
    }
    list.insertBefore(
      selectedItem,
      dropItem === selectedItem.nextElementSibling
        ? dropItem.nextElementSibling
        : dropItem
    );
  };

  const handleDragEnd = (event: ReactDragEvent<HTMLLIElement>) => {
    const selectedItem = event.currentTarget;
    const list = selectedItem.closest('ul');
    const dropItem =
      pointer.current === null
        ? selectedItem
        : (listItemAt(pointer.current) ??
          (list === null
            ? null
            : pointer.current.y > list.getBoundingClientRect().bottom
              ? list.lastElementChild
              : list.firstElementChild));

    const { index: dragIndex } = selectedItem.dataset;
    if (
      dropItem !== null &&
      list !== null &&
      dropItem.closest('ul') === list &&
      dragIndex !== undefined
    ) {
      onMove?.(dragIndex, dropIndex.current);
    } else {
      event.preventDefault();
      event.stopPropagation();
    }
    selectedItem.dataset.dragActive = 'false';
    document.removeEventListener('dragover', trackPointer.current);
  };

  const draggable = onMove !== undefined;

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- drag handlers only; the switch inside is the keyboard control
    <li
      draggable={draggable ? 'true' : undefined}
      onDrag={draggable ? handleDrag : undefined}
      onDragStart={draggable ? handleDragStart : undefined}
      onDragEnd={draggable ? handleDragEnd : undefined}
      onDragOver={draggable ? handleDragOver : undefined}
      data-index={index}
      className={item}
    >
      <Switch.Root
        size="sm"
        checked={selected}
        onCheckedChange={(details) => onToggle?.(details.checked)}
        name={String(index)}
      >
        <Switch.HiddenInput />
        <Switch.Control />
        <Switch.Label>
          <FieldTitle label={label} source={source} resource={resource} />
        </Switch.Label>
      </Switch.Root>
      {draggable && <GripVertical className={dragIcon} />}
    </li>
  );
}

export interface FieldToggleProps {
  selected: boolean;
  label: ReactNode;
  onToggle?: (checked: boolean) => void;
  onMove?: (
    dragIndex: string | number,
    dropIndex: string | number | null
  ) => void;
  source: string;
  index: number | string;
}
