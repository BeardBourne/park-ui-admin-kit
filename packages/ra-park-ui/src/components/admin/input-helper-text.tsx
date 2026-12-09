// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { useTranslate } from 'ra-core';
import { isValidElement, type ReactNode } from 'react';
import { isEmptyNode } from '../../lib/isEmptyNode';
import { FormDescription } from './form';

export function InputHelperText({ helperText }: { helperText?: ReactNode }) {
  const translate = useTranslate();

  if (isEmptyNode(helperText)) {
    return null;
  }

  if (isValidElement(helperText)) {
    return helperText;
  }

  return (
    <FormDescription>
      {typeof helperText === 'string'
        ? translate(helperText, { _: helperText })
        : helperText}
    </FormDescription>
  );
}
