import { createListCollection } from '@ark-ui/react/collection';
import { Portal } from '@ark-ui/react/portal';
import { useScope } from '../../core';
import { css, cx } from 'park-ui-admin-kit/css';
import { useTranslate } from 'ra-core';
import * as Select from '../ui/select';
import { popupLayer } from './popup-layer';

const root = css({ minW: '48', width: 'auto' });

export type ScopeSwitcherProps = {
  /** A translation key or text; `ra_park_ui.scope.label` by default. Shown to screen readers, and above with `showLabel`. */
  label?: string;
  showLabel?: boolean;
  className?: string;
};

/**
 * Selects the current scope of the enclosing `<ScopeBase>` (from `../../core`): a Park UI select of
 * its scopes. Selecting one changes the URL, and the pages below `<ScopeBase>` load that scope's data. Renders nothing
 * outside a `<ScopeBase>`, and nothing to choose from with a single scope.
 */
export function ScopeSwitcher({
  label = 'ra_park_ui.scope.label',
  showLabel = false,
  className,
}: ScopeSwitcherProps) {
  const scope = useScope();
  const translate = useTranslate();
  const collection = createListCollection({
    items: [...(scope?.scopes ?? [])],
    itemToValue: (item) => item.id,
    itemToString: (item) => item.name,
  });
  const text = translate(label, { _: label });
  return scope === undefined || scope.scopes.length < 2 ? null : (
    <Select.Root
      className={cx(root, className)}
      collection={collection}
      value={[scope.scope]}
      onValueChange={({ value: [id] }) => {
        if (id !== undefined && id !== scope.scope) {
          scope.setScope(id);
        }
      }}
      size="sm"
    >
      {showLabel ? <Select.Label>{text}</Select.Label> : null}
      <Select.Control>
        <Select.Trigger aria-label={showLabel ? undefined : text}>
          <Select.ValueText />
          <Select.IndicatorGroup>
            <Select.Indicator />
          </Select.IndicatorGroup>
        </Select.Trigger>
      </Select.Control>
      <Portal>
        <Select.Positioner>
          <Select.Content className={popupLayer}>
            {collection.items.map((item) => (
              <Select.Item key={item.id} item={item}>
                <Select.ItemText>{item.name}</Select.ItemText>
                <Select.ItemIndicator />
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Positioner>
      </Portal>
      <Select.HiddenSelect />
    </Select.Root>
  );
}
