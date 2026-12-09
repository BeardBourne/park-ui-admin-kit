import { Clipboard } from '@ark-ui/react/clipboard';
import { css } from 'park-ui-admin-kit/css';
import { CheckIcon, CopyIcon, EyeIcon, EyeOffIcon } from 'lucide-react';
import { useTranslate } from 'ra-core';
import { type ReactNode, useState } from 'react';
import * as Alert from '../ui/alert';
import { IconButton } from '../ui/button';

const rootClass = css({ display: 'flex', flexDirection: 'column', gap: '3' });
const labelClass = css({
  textStyle: 'sm',
  fontWeight: 'medium',
  color: 'fg.default',
});
const controlClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  borderWidth: '1px',
  borderColor: 'border',
  borderRadius: 'l2',
  bg: 'gray.surface.bg',
  ps: '3',
  pe: '1',
  py: '1',
});
const valueClass = css({
  flex: '1',
  fontFamily: 'mono',
  textStyle: 'md',
  overflowWrap: 'anywhere',
  userSelect: 'all',
});

/** The bullets of a password field, one per character. */
const masked = (value: string) => '•'.repeat(value.length);

/**
 * A value the server answers only once, such as a temporary password or an API key: shown with a copy button and a
 * show / hide toggle, above a warning that it can't be shown again (`warning={false}` drops it; a node replaces it).
 *
 * The toggle is react-admin's `PasswordInput` (ra-ui-materialui 5.15.7, MIT): its icons and
 * `ra.input.password.toggle_*` labels. Unlike `PasswordInput`, `initiallyVisible` defaults to `true`: the value is
 * read off the screen to be handed over, and copying works either way.
 */
export function SecretValue({
  value,
  label,
  warning = 'ra_park_ui.secret_value.shown_once',
  initiallyVisible = true,
  className,
}: SecretValueProps) {
  const translate = useTranslate();
  const [visible, setVisible] = useState(initiallyVisible);
  const copyLabel = translate('ra_park_ui.secret_value.copy', { _: 'Copy' });
  const toggleLabel = translate(
    visible
      ? 'ra.input.password.toggle_visible'
      : 'ra.input.password.toggle_hidden'
  );
  return (
    <Clipboard.Root value={value} className={className ?? rootClass}>
      {label === undefined ? null : (
        <Clipboard.Label className={labelClass}>
          {typeof label === 'string' ? translate(label, { _: label }) : label}
        </Clipboard.Label>
      )}
      <Clipboard.Control className={controlClass}>
        <code className={valueClass}>{visible ? value : masked(value)}</code>
        <IconButton
          variant="plain"
          colorPalette="gray"
          size="sm"
          aria-label={toggleLabel}
          title={toggleLabel}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeIcon /> : <EyeOffIcon />}
        </IconButton>
        <Clipboard.Trigger asChild>
          <IconButton
            variant="plain"
            colorPalette="gray"
            size="sm"
            aria-label={copyLabel}
            title={copyLabel}
          >
            <Clipboard.Indicator
              copied={
                <CheckIcon
                  aria-label={translate('ra_park_ui.secret_value.copied', {
                    _: 'Copied',
                  })}
                />
              }
            >
              <CopyIcon />
            </Clipboard.Indicator>
          </IconButton>
        </Clipboard.Trigger>
      </Clipboard.Control>
      {warning === false ? null : (
        <Alert.Root status="warning">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Description>
              {typeof warning === 'string'
                ? translate(warning, {
                    _: 'Copy it now: it will not be shown again.',
                  })
                : warning}
            </Alert.Description>
          </Alert.Content>
        </Alert.Root>
      )}
    </Clipboard.Root>
  );
}

export interface SecretValueProps {
  value: string;
  /** Above the value. A string is translated. */
  label?: ReactNode;
  /** A string is translated. Default `ra_park_ui.secret_value.shown_once`. */
  warning?: ReactNode;
  /** Default `true`. */
  initiallyVisible?: boolean;
  className?: string;
}
