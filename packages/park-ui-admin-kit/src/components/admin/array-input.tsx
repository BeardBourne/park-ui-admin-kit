// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment -- ra-core's sanitizeInputRestProps returns any */
import { css, cx } from 'park-ui-admin-kit/css';
import {
  ArrayInputBase,
  FieldTitle,
  type InputProps,
  isRequired,
  sanitizeInputRestProps,
  useSourceContext,
} from 'ra-core';
import { type ReactNode, useId } from 'react';
import * as Field from '../ui/field';
import { Skeleton } from '../ui/skeleton';
import { FormError, FormField } from './form';
import { InputHelperText } from './input-helper-text';

const root = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
  width: 'full',
});
const label = css({ color: 'fg.muted' });
const skeleton = css({ h: '9', width: 'full' });

/**
 * Creates a list of sub-forms for editing arrays of data embedded inside a record.
 *
 * Requires a form iterator child (typically `<SimpleFormIterator>`) to render and manage individual array items.
 *
 * @example
 * <ArrayInput source="items">
 *   <SimpleFormIterator inline>
 *     <TextInput source="name" />
 *     <NumberInput source="price" />
 *   </SimpleFormIterator>
 * </ArrayInput>
 */
export function ArrayInput(props: ArrayInputProps) {
  const {
    className,
    defaultValue = [],
    label: labelProp,
    isPending,
    children,
    helperText,
    resource: resourceFromProps,
    source: arraySource,
    validate,
    ...rest
  } = props;

  const parentSourceContext = useSourceContext();
  const finalSource = parentSourceContext.getSource(arraySource);
  const id = useId();
  const labelId = `${id}-label`;

  if (isPending === true) {
    return <Skeleton className={skeleton} />;
  }

  return (
    <FormField
      id={id}
      className={cx('ra-input', `ra-input-${finalSource}`, className, root)}
      aria-labelledby={labelId}
      name={finalSource}
      {...sanitizeInputRestProps(rest)}
    >
      <Field.Label className={label} id={labelId}>
        <FieldTitle
          label={labelProp}
          source={arraySource}
          resource={resourceFromProps}
          isRequired={isRequired(validate)}
        />
      </Field.Label>
      <ArrayInputBase {...props} defaultValue={defaultValue}>
        {children}
      </ArrayInputBase>
      <InputHelperText helperText={helperText} />
      <FormError />
    </FormField>
  );
}

export interface ArrayInputProps extends Omit<
  InputProps,
  'disabled' | 'readOnly'
> {
  className?: string;
  children: ReactNode;
  isFetching?: boolean;
  isLoading?: boolean;
  isPending?: boolean;
}
