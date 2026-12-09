// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import { css, cx } from 'park-ui-admin-kit/css';
import { isNil } from 'es-toolkit';
import { Search, X } from 'lucide-react';
import { useTranslate } from 'ra-core';
import { useFormContext, useWatch } from 'react-hook-form';
import { IconButton } from '../ui/button';
import { TextInput, type TextInputProps } from './text-input';

const root = css({
  display: 'flex',
  flexGrow: '1',
  mt: 'auto',
  position: 'relative',
});

const grow = css({ flexGrow: '1' });

const iconSpace = css({ pe: '8' });

const iconAndClearSpace = css({ pe: '16' });

const centeredY = css({
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
});

const searchIcon = css({
  boxSize: '4',
  color: 'fg.muted',
  pointerEvents: 'none',
  right: '3',
});

const clearButton = css({ borderRadius: 'full', right: '8' });

/**
 * Text input with a search icon, designed for filter forms without a label.
 *
 * It uses the 'q' source for full-text search by default.
 */
export function SearchInput(props: SearchInputProps) {
  const { label, className, disableClearable, source = 'q', ...rest } = props;
  const translate = useTranslate();
  const { setValue } = useFormContext();
  const fieldValue: unknown = useWatch({ name: source });

  if (label !== undefined && label !== false) {
    throw new Error(
      "<SearchInput> isn't designed to be used with a label prop. Use <TextInput> if you need a label."
    );
  }

  const showClearButton =
    disableClearable !== true && fieldValue !== '' && !isNil(fieldValue);

  return (
    <div className={root}>
      <TextInput
        source={source}
        label={false}
        helperText={false}
        placeholder={translate('ra.action.search')}
        className={cx(grow, className)}
        inputClassName={showClearButton ? iconAndClearSpace : iconSpace}
        {...rest}
      />
      <Search className={cx(centeredY, searchIcon)} />
      {showClearButton && (
        <IconButton
          variant="plain"
          colorPalette="gray"
          size="2xs"
          className={cx(centeredY, clearButton)}
          onClick={() => setValue(source, '', { shouldDirty: true })}
          aria-label={translate('ra.action.clear_search', {
            _: 'Clear search',
          })}
        >
          <X />
        </IconButton>
      )}
    </div>
  );
}

export type SearchInputProps = Omit<TextInputProps, 'source'> & {
  source?: string;
  disableClearable?: boolean;
};
