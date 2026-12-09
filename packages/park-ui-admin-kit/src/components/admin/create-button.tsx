// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { useRecordDialogLinkState } from '../../core';
import { cx } from 'park-ui-admin-kit/css';
import { Plus } from 'lucide-react';
import {
  LinkBase,
  useCanAccess,
  useCreatePath,
  useGetResourceLabel,
  useResourceContext,
  useResourceTranslation,
} from 'ra-core';
import type { MouseEvent } from 'react';
import { buttonVariants } from '../ui/button';

export type CreateButtonProps = { label?: string; resource?: string };

// useful to prevent click bubbling in a datagrid with rowClick
const stopPropagation = (e: MouseEvent) => e.stopPropagation();

export function CreateButton({
  label,
  resource: targetResource,
}: CreateButtonProps) {
  const resource = useResourceContext();
  const createPath = useCreatePath();
  const linkResource = targetResource ?? resource;
  const link = createPath({ resource: linkResource, type: 'create' });
  const state = useRecordDialogLinkState(linkResource);
  const getResourceLabel = useGetResourceLabel();
  const translatedLabel = useResourceTranslation({
    resourceI18nKey:
      linkResource === undefined
        ? undefined
        : `resources.${linkResource}.action.create`,
    baseI18nKey: 'ra.action.create',
    options: {
      name:
        linkResource === undefined
          ? undefined
          : getResourceLabel(linkResource, 1),
    },
    userText: label,
  });
  const { canAccess } = useCanAccess({
    action: 'create',
    resource: linkResource,
  });
  return canAccess === true ? (
    <LinkBase
      className={cx(buttonVariants({ variant: 'outline' }))}
      to={link}
      state={state}
      onClick={stopPropagation}
    >
      <Plus />
      {translatedLabel}
    </LinkBase>
  ) : null;
}
