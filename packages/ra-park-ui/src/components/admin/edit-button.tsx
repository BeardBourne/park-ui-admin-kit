// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { useRecordDialogLinkState } from '../../core';
import { Pencil } from 'lucide-react';
import {
  LinkBase,
  type RaRecord,
  useCanAccess,
  useCreatePath,
  useGetResourceLabel,
  useRecordContext,
  useResourceContext,
  useResourceTranslation,
} from 'ra-core';
import type { MouseEvent } from 'react';
import { buttonVariants } from '../ui/button';

export type EditButtonProps = {
  record?: RaRecord;
  resource?: string;
  label?: string;
};

// useful to prevent click bubbling in a datagrid with rowClick
const stopPropagation = (e: MouseEvent) => e.stopPropagation();

export function EditButton(props: EditButtonProps) {
  const resource = useResourceContext(props);
  const record = useRecordContext(props);
  const createPath = useCreatePath();
  const link = createPath({ resource, type: 'edit', id: record?.id });
  const state = useRecordDialogLinkState(resource);
  const getResourceLabel = useGetResourceLabel();
  const label = useResourceTranslation({
    resourceI18nKey:
      resource === undefined ? undefined : `resources.${resource}.action.edit`,
    baseI18nKey: 'ra.action.edit',
    options: {
      name: resource === undefined ? undefined : getResourceLabel(resource, 1),
    },
    userText: props.label,
  });
  const { canAccess } = useCanAccess({ action: 'edit', resource, record });
  return canAccess === true ? (
    <LinkBase
      className={buttonVariants({ variant: 'outline' })}
      to={link}
      state={state}
      onClick={stopPropagation}
    >
      <Pencil />
      {label}
    </LinkBase>
  ) : null;
}
