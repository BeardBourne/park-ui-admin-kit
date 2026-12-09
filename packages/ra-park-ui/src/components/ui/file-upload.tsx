// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/file-upload.tsx`, MIT.
import { FileUpload } from '@ark-ui/react/file-upload';
import { createSlotRecipeContext } from 'ra-park-ui/jsx';
import { fileUpload } from 'ra-park-ui/recipes';

const { withProvider, withContext } = createSlotRecipeContext(fileUpload);

export const Root = withProvider(FileUpload.Root, 'root');
export const Dropzone = withContext(FileUpload.Dropzone, 'dropzone');
export const { HiddenInput } = FileUpload;
