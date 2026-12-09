// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { useRecordDialog } from '../../core';
import { CircleX } from 'lucide-react';
import { Translate, useNavigate } from 'ra-core';
import type { ComponentProps } from 'react';
import { Button } from '../ui/button';

export function CancelButton(props: ComponentProps<typeof Button>) {
  const navigate = useNavigate();
  // Inside a record dialog, cancelling closes the dialog rather than leaving the page it sits on.
  const dialog = useRecordDialog();
  return (
    <Button
      type="button"
      variant="plain"
      colorPalette="gray"
      onClick={dialog?.close ?? (() => navigate(-1))}
      {...props}
    >
      <CircleX />
      <Translate i18nKey="ra.action.cancel">Cancel</Translate>
    </Button>
  );
}
