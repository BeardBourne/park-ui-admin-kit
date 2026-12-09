// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css } from 'ra-park-ui/css';
import { LoaderCircle, RotateCw } from 'lucide-react';
import { useLoading, useRefresh } from 'ra-core';
import { IconButton } from '../ui/button';

const hiddenBelowSm = css({ hideBelow: 'sm' });
const spin = css({ animation: 'spin' });

export function RefreshButton() {
  const refresh = useRefresh();
  const loading = useLoading();

  return (
    <IconButton
      onClick={() => refresh()}
      variant="plain"
      colorPalette="gray"
      className={hiddenBelowSm}
    >
      {loading ? <LoaderCircle className={spin} /> : <RotateCw />}
    </IconButton>
  );
}
