// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css } from 'park-ui-admin-kit/css';
import { LoaderCircle, RotateCw } from 'lucide-react';
import { useLoading, useRefresh, useTranslate } from 'ra-core';
import { IconButton } from '../ui/button';

const spin = css({ animation: 'spin' });

export function RefreshButton() {
  const refresh = useRefresh();
  const loading = useLoading();
  const translate = useTranslate();

  return (
    <IconButton
      onClick={() => refresh()}
      variant="plain"
      colorPalette="gray"
      aria-label={translate('ra.action.refresh', { _: 'Refresh' })}
    >
      {loading ? <LoaderCircle className={spin} /> : <RotateCw />}
    </IconButton>
  );
}
