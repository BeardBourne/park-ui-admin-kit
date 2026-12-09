// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { useRecordDialogLinkState } from '../../core';
import { Eye } from 'lucide-react';
import {
  LinkBase,
  useCanAccess,
  useCreatePath,
  useGetResourceLabel,
  useRecordContext,
  useResourceContext,
  useResourceTranslation,
} from 'ra-core';
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react';
import { buttonVariants } from '../ui/button';

export type ShowButtonProps = {
  label?: string;
  icon?: ReactNode;
} & AnchorHTMLAttributes<HTMLAnchorElement>;

// useful to prevent click bubbling in a datagrid with rowClick
const stopPropagation = (e: MouseEvent) => e.stopPropagation();

export function ShowButton(props: ShowButtonProps) {
  const resource = useResourceContext();
  const record = useRecordContext();
  const createPath = useCreatePath();
  const link = createPath({ resource, type: 'show', id: record?.id });
  const state = useRecordDialogLinkState(resource);
  const { label: labelProp, icon, ...rest } = props;
  const getResourceLabel = useGetResourceLabel();
  const label = useResourceTranslation({
    resourceI18nKey:
      resource === undefined ? undefined : `resources.${resource}.action.show`,
    baseI18nKey: 'ra.action.show',
    options: {
      name: resource === undefined ? undefined : getResourceLabel(resource, 1),
    },
    userText: labelProp,
  });
  const { canAccess } = useCanAccess({ action: 'show', resource, record });
  return canAccess === true ? (
    <LinkBase
      className={buttonVariants({ variant: 'outline' })}
      to={link}
      state={state}
      onClick={stopPropagation}
      {...rest}
    >
      {icon ?? <Eye />}
      {label}
    </LinkBase>
  ) : null;
}
