// Ported from Park UI (https://github.com/chakra-ui/park-ui) `components/react/src/components/ui/file-upload.tsx`, MIT.
import { FileUpload } from '@ark-ui/react/file-upload';
import { createSlotRecipeContext } from 'park-ui-admin-kit/jsx';
import { fileUpload } from 'park-ui-admin-kit/recipes';

const { withProvider, withContext } = createSlotRecipeContext(fileUpload);

export const Root = withProvider(FileUpload.Root, 'root');
export const Dropzone = withContext(FileUpload.Dropzone, 'dropzone');
export const { HiddenInput } = FileUpload;
