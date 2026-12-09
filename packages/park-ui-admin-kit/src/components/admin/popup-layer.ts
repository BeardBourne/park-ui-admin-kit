import { css } from 'park-ui-admin-kit/css';

/**
 * For an input's portaled listbox: Park UI's combobox and select recipes put it at `dropdown`, below `modal`, so in a
 * create/edit dialog it would open behind the dialog. `popover` sits above modals, as Park UI's popover does.
 *
 * @package
 */
export const popupLayer = css({ zIndex: 'popover' });
