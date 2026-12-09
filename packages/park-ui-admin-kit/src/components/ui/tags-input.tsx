// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/tags-input.tsx`, MIT.
import { TagsInput, useTagsInputContext } from '@ark-ui/react/tags-input';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { tagsInput } from 'park-ui-admin-kit/recipes';
import { XIcon } from 'lucide-react';
import type { ComponentProps } from 'react';

const { withProvider, withContext } = createSlotRecipeContext(tagsInput);

export const Root = withProvider(TagsInput.Root, 'root');
export const Control = withContext(TagsInput.Control, 'control');
export const { HiddenInput } = TagsInput;
export const Input = withContext(TagsInput.Input, 'input');
const Item = withContext(TagsInput.Item, 'item');
const ItemDeleteTrigger = withContext(
  TagsInput.ItemDeleteTrigger,
  'itemDeleteTrigger',
  { defaultProps: { children: <XIcon /> } }
);
const ItemInput = withContext(TagsInput.ItemInput, 'itemInput');
const ItemPreview = withContext(TagsInput.ItemPreview, 'itemPreview');
const ItemText = withContext(TagsInput.ItemText, 'itemText');

type ItemsProps = Omit<ComponentProps<typeof Item>, 'value' | 'index'>;

export function Items(props: ItemsProps) {
  const context = useTagsInputContext();
  return context.value.map((item, index) => (
    // Duplicate tags are allowed, so the index is the identity.
    <Item key={`${item}-${index}`} index={index} value={item} {...props}>
      <ItemPreview>
        <ItemText>{item}</ItemText>
        <ItemDeleteTrigger />
      </ItemPreview>
      <ItemInput />
    </Item>
  ));
}
