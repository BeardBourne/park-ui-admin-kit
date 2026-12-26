import { css } from 'park-ui-admin-kit/css';

/**
 * For an input's portaled listbox. The stock theme puts every list above the dialogs (`panda/preset.ts`), but an app
 * with recipes of its own (`theme: 'none'`, or a preset after the stock one) may have Park UI's, which put it at
 * `dropdown`, below `modal`. This keeps the kit's inputs usable in a dialog there too.
 *
 * @package
 */
export const popupLayer = css({
  zIndex: 'calc({zIndex.popover} + var(--layer-index, 0))',
});
