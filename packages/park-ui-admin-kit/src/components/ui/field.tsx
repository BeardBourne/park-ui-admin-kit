// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/field.tsx`, MIT.
import { Field } from '@ark-ui/react/field';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { field } from 'park-ui-admin-kit/recipes';

const { withProvider, withContext } = createSlotRecipeContext(field);

export const Root = withProvider(Field.Root, 'root');
export const ErrorText = withContext(Field.ErrorText, 'errorText');
export const HelperText = withContext(Field.HelperText, 'helperText');
export const Label = withContext(Field.Label, 'label');
