// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- ra-core hooks and contexts are typed any */
import { Download } from 'lucide-react';
import {
  type Exporter,
  fetchRelatedRecords,
  useDataProvider,
  useGetResourceLabel,
  useListContext,
  useNotify,
  useResourceTranslation,
} from 'ra-core';
import type { MouseEvent, ReactNode } from 'react';
import { Button } from '../ui/button';

const defaultIcon = <Download />;

export function ExportButton(props: ExportButtonProps) {
  const {
    maxResults = 1000,
    onClick,
    label: labelProp,
    icon = defaultIcon,
    exporter: customExporter,
    meta,
    className,
  } = props;
  const {
    filter,
    filterValues,
    resource,
    sort,
    exporter: exporterFromContext,
    total,
  } = useListContext();
  const exporter = customExporter ?? exporterFromContext;
  const dataProvider = useDataProvider();
  const notify = useNotify();
  const getResourceLabel = useGetResourceLabel();
  const label = useResourceTranslation({
    resourceI18nKey: `resources.${resource}.action.export`,
    baseI18nKey: 'ra.action.export',
    options: { name: getResourceLabel(resource, 1) },
    userText: labelProp,
  });
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    dataProvider
      .getList(resource, {
        sort,
        filter: filter ? { ...filterValues, ...filter } : filterValues,
        pagination: { page: 1, perPage: maxResults },
        meta,
      })
      .then(({ data }) =>
        typeof exporter === 'function'
          ? exporter(
              data,
              fetchRelatedRecords(dataProvider),
              dataProvider,
              resource
            )
          : undefined
      )
      .catch(() => {
        notify('HTTP Error', { type: 'error' });
      });
    onClick?.(event);
  };

  return (
    <Button
      variant="outline"
      onClick={handleClick}
      disabled={total === 0}
      className={className}
    >
      {icon}
      {label}
    </Button>
  );
}

export interface ExportButtonProps {
  className?: string;
  exporter?: Exporter;
  icon?: ReactNode;
  label?: string;
  maxResults?: number;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
  resource?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- opaque data-provider meta
  meta?: any;
}
