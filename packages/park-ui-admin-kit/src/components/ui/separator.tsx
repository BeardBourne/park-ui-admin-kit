// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
// Park UI has no separator recipe, so this is plain css on Park UI's `border` token.
import { css, cx } from 'park-ui-admin-kit/css';

const base = css({ bg: 'border', flexShrink: '0' });
const sizes = {
  horizontal: css({ h: '1px', w: 'full' }),
  vertical: css({ h: 'full', w: '1px' }),
};

export function Separator({
  orientation = 'horizontal',
  className,
}: {
  orientation?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <div
      role="none"
      data-orientation={orientation}
      className={cx(base, sizes[orientation], className)}
    />
  );
}
