// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css, cx } from 'park-ui-admin-kit/css';
import { Loader2 } from 'lucide-react';

const sizes = {
  small: css({ boxSize: '6' }),
  medium: css({ boxSize: '8' }),
  large: css({ boxSize: '12' }),
};

const loader = css({ animation: 'spin', color: 'colorPalette.plain.fg' });
const wrapper = css({
  alignItems: 'center',
  flexDirection: 'column',
  justifyContent: 'center',
});
const shown = css({ display: 'flex' });
const hidden = css({ display: 'none' });

export function Spinner({
  size = 'medium',
  show = true,
  className,
}: {
  size?: keyof typeof sizes;
  show?: boolean;
  className?: string;
}) {
  return (
    <span className={cx(wrapper, show ? shown : hidden)}>
      <Loader2 className={cx(loader, sizes[size], className)} />
    </span>
  );
}
