// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- ra-core's useInput returns an any-typed field, and file values are any-typed records */
import type { FileUploadRootProps } from '@ark-ui/react/file-upload';
import { css, cx } from 'park-ui-admin-kit/css';
import { isNil } from 'es-toolkit';
import { XCircle } from 'lucide-react';
import {
  FieldTitle,
  type InputProps,
  RecordContextProvider,
  shallowEqual,
  useInput,
  useTranslate,
} from 'ra-core';
import {
  Children,
  createElement,
  type ComponentProps,
  type ComponentType,
  type HTMLAttributes,
  isValidElement,
  type ReactNode,
} from 'react';
import { IconButton } from '../ui/button';
import * as FileUpload from '../ui/file-upload';
import { FormError, FormField, FormLabel } from './form';
import { InputHelperText } from './input-helper-text';

const fullWidth = css({ width: 'full' });
const dropzone = css({
  color: 'fg.muted',
  cursor: 'pointer',
  minHeight: 'auto',
  textAlign: 'center',
  textStyle: 'sm',
  _disabled: { cursor: 'not-allowed', opacity: '0.6' },
});
const previews = css({ display: 'flex', flexDirection: 'column', gap: '1' });
const preview = css({ alignItems: 'center', display: 'flex', gap: '1' });
const removeIconButton = css({ borderRadius: 'full' });

const transformFile = (file: unknown) =>
  file instanceof File
    ? ({
        rawFile: file,
        src: URL.createObjectURL(file),
        title: file.name,
      } satisfies TransformedFile)
    : file;

/**
 * Preview container for uploaded files in `<FileInput>`, with a remove button.
 *
 * @internal
 */
export function FileInputPreview(props: FileInputPreviewProps) {
  const {
    className,
    children,
    file: _file,
    onRemove,
    removeIcon = XCircle,
    ...rest
  } = props;
  const translate = useTranslate();

  return (
    <div className={cx(preview, className)} {...rest}>
      <IconButton
        type="button"
        variant="plain"
        colorPalette="gray"
        size="xs"
        className={removeIconButton}
        onClick={onRemove}
        aria-label={translate('ra.action.delete')}
        title={translate('ra.action.delete')}
      >
        {createElement(removeIcon)}
      </IconButton>
      {children}
    </div>
  );
}

/**
 * File upload input with drag-and-drop support and preview capabilities.
 *
 * Built on Ark UI's FileUpload, with support for multiple files, file type restrictions (`accept`), and size
 * constraints. Pass a child component (typically `<FileField>`) to render file previews.
 *
 * @example
 * <FileInput source="attachments" multiple accept={{ 'image/*': [], 'application/pdf': [] }}>
 *   <FileField source="src" title="title" />
 * </FileInput>
 */
export function FileInput(props: FileInputProps) {
  const {
    alwaysOn,
    defaultValue,
    format,
    label,
    helperText,
    name: nameProp,
    onBlur: onBlurProp,
    onChange: onChangeProp,
    parse,
    resource,
    source,
    validate,
    readOnly,
    disabled,

    accept,
    maxSize,
    minSize,
    multiple = false,
    options = {},

    children,
    className,
    inputProps,

    onRemove: onRemoveProp,
    validateFileRemoval,

    placeholder,
    labelMultiple = 'ra.input.file.upload_several',
    labelSingle = 'ra.input.file.upload_single',
    removeIcon,
    ...rest
  } = props;
  const translate = useTranslate();

  // turn a browser dropped file structure into expected structure
  const transformFiles = (files: unknown) =>
    isNil(files) || files === ''
      ? multiple
        ? []
        : null
      : Array.isArray(files)
        ? files.map(transformFile)
        : transformFile(files);

  const {
    id,
    field: { onChange, onBlur, value, name },
    isRequired,
  } = useInput({
    alwaysOn,
    defaultValue,
    format: format ?? transformFiles,
    label,
    helperText,
    name: nameProp,
    onBlur: onBlurProp,
    onChange: onChangeProp,
    parse: parse ?? transformFiles,
    resource,
    source,
    validate,
    readOnly,
    disabled,
  });
  const files = isNil(value) ? [] : Array.isArray(value) ? value : [value];
  const isDisabled = disabled === true || readOnly === true;

  const handleAccept = (newFiles: Array<File>) => {
    onChange(multiple ? [...files, ...newFiles] : newFiles[0]);
    onBlur();
  };

  const onRemove = (file: unknown) => async () => {
    if (validateFileRemoval !== undefined) {
      try {
        await validateFileRemoval(file);
      } catch {
        return;
      }
    }
    onChange(
      multiple
        ? files.filter((stateFile) => !shallowEqual(stateFile, file))
        : null
    );
    onBlur();
    onRemoveProp?.(file);
  };

  const onlyChild = Children.toArray(children).at(0);
  const childrenElement = isValidElement(onlyChild) ? onlyChild : undefined;

  return (
    <FormField
      id={id}
      name={name}
      className={cx(fullWidth, className)}
      {...rest}
    >
      <FormLabel htmlFor={id}>
        <FieldTitle
          label={label}
          source={source}
          resource={resource}
          isRequired={isRequired}
        />
      </FormLabel>
      <FileUpload.Root
        accept={accept}
        maxFileSize={maxSize}
        minFileSize={minSize}
        maxFiles={multiple ? Number.POSITIVE_INFINITY : 1}
        disabled={isDisabled}
        // The form value holds the files; Ark only reports each new drop or pick.
        acceptedFiles={[]}
        {...options}
        onFileAccept={(details) => {
          handleAccept(details.files);
          options.onFileAccept?.(details);
        }}
      >
        <FileUpload.Dropzone className={dropzone}>
          {placeholder ?? (
            <p>{translate(multiple ? labelMultiple : labelSingle)}</p>
          )}
        </FileUpload.Dropzone>
        <FileUpload.HiddenInput name={name} {...inputProps} />
      </FileUpload.Root>
      <InputHelperText helperText={helperText} />
      <FormError />
      {childrenElement !== undefined && (
        <div className={cx('previews', previews)}>
          {files.map((file, index) => (
            <FileInputPreview
              // Files have no identity of their own: two drops of the same file are two entries.
              key={index}
              file={file}
              onRemove={onRemove(file)}
              removeIcon={removeIcon}
            >
              <RecordContextProvider value={file}>
                {childrenElement}
              </RecordContextProvider>
            </FileInputPreview>
          ))}
        </div>
      )}
    </FormField>
  );
}

export type FileInputProps = Omit<InputProps, 'type'> & {
  accept?: FileUploadRootProps['accept'];
  className?: string;
  children?: ReactNode;
  labelMultiple?: string;
  labelSingle?: string;
  maxSize?: number;
  minSize?: number;
  multiple?: boolean;
  /** Props of Ark UI's `FileUpload.Root` (react-dropzone options in shadcn-admin-kit). */
  options?: Omit<FileUploadRootProps, 'acceptedFiles' | 'defaultAcceptedFiles'>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- file values are any-typed records
  onRemove?: (file: any) => void;
  placeholder?: ReactNode;
  removeIcon?: ComponentType<{ className?: string }>;
  inputProps?: ComponentProps<'input'>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- file values are any-typed records
  validateFileRemoval?: (file: any) => boolean | Promise<boolean>;
};

export interface TransformedFile {
  rawFile: File;
  src: string;
  title: string;
}

export interface FileInputPreviewProps extends HTMLAttributes<HTMLDivElement> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- file values are any-typed records
  file: any;
  onRemove: () => void;
  removeIcon?: ComponentType<{ className?: string }>;
}
