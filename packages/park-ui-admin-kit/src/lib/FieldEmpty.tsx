// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { useTranslate } from 'ra-core';
import type { HTMLAttributes, ReactNode } from 'react';
import { isEmptyNode } from './isEmptyNode';

/** The `empty` fallback shared by the simple fields: nothing at all when `empty` is itself empty. */
export function FieldEmpty({
  empty,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { empty?: ReactNode }) {
  const translate = useTranslate();
  return isEmptyNode(empty) ? null : (
    <span {...rest}>
      {typeof empty === 'string' ? translate(empty, { _: empty }) : empty}
    </span>
  );
}
