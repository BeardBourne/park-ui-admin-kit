import { Portal } from '@ark-ui/react/portal';
import {
  type UseRecordActionOptions,
  type UseRecordActionResult,
  useRecordAction,
} from '../../core';
import { css } from 'park-ui-admin-kit/css';
import { type DataProvider, type RaRecord, useTranslate } from 'ra-core';
import { type MouseEvent, type ReactNode, useState } from 'react';
import { Button, type ButtonProps } from '../ui/button';
import * as Dialog from '../ui/dialog';
import { Confirm, type ConfirmProps } from './confirm';
import { IconButtonWithTooltip } from './icon-button-with-tooltip';

// React events bubble out of portals along the component tree, so clicks in the dialogs would reach a DataTable row
// and open the record. `display: contents` keeps the wrapper out of the layout.
const stopClicksClass = css({ display: 'contents' });
const stopPropagation = (event: MouseEvent) => event.stopPropagation();

const resultBodyClass = css({ alignItems: 'stretch' });

export interface RecordActionDialogsProps<RecordType extends RaRecord, Result> {
  /** What `useRecordAction` returned. */
  action: UseRecordActionResult<RecordType, Result>;
  /**
   * Without it no confirmation is shown: pass `confirm: false` to `useRecordAction` too. A string is translated, with
   * the record's fields and `titleTranslateOptions` as interpolation options.
   */
  confirmTitle?: ReactNode;
  /** A string is translated, with the record's fields and `contentTranslateOptions` as interpolation options. */
  confirmContent?: ReactNode | ((record: RecordType) => ReactNode);
  /** As on react-admin's `UpdateButton`. */
  titleTranslateOptions?: object;
  contentTranslateOptions?: object;
  /** The confirm button's label. Default `ra.action.confirm`. */
  confirmLabel?: string;
  confirmColor?: ConfirmProps['confirmColor'];
  /** Without it no result dialog is shown. */
  renderResult?: (result: Result, record: RecordType) => ReactNode;
  /** A string is translated. */
  resultTitle?: ReactNode;
}

function ResultDialog<RecordType extends RaRecord, Result>({
  action,
  renderResult,
  resultTitle,
}: Pick<
  RecordActionDialogsProps<RecordType, Result>,
  'action' | 'renderResult' | 'resultTitle'
> & { renderResult: (result: Result, record: RecordType) => ReactNode }) {
  const translate = useTranslate();
  const { state } = action;
  // The result stays in the hook until the closing animation ends, so the dialog doesn't empty while it fades.
  const [isClosing, setClosing] = useState(false);
  return (
    <Dialog.Root
      open={state.status === 'done' && !isClosing}
      onOpenChange={({ open }) => setClosing(!open)}
      onExitComplete={() => {
        setClosing(false);
        action.close();
      }}
      // A stray click or Escape would lose a result that may not be shown again: only the button closes it.
      closeOnInteractOutside={false}
      closeOnEscape={false}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>
                {typeof resultTitle === 'string'
                  ? translate(resultTitle, { _: resultTitle })
                  : resultTitle}
              </Dialog.Title>
            </Dialog.Header>
            <Dialog.Body className={resultBodyClass}>
              {state.status === 'done'
                ? renderResult(state.result, state.record)
                : null}
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.CloseTrigger asChild>
                <Button>{translate('ra.action.close', { _: 'Close' })}</Button>
              </Dialog.CloseTrigger>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

const confirmingRecord = <RecordType extends RaRecord, Result>(
  { state }: UseRecordActionResult<RecordType, Result>,
  withConfirm: boolean
): RecordType | undefined => {
  switch (state.status) {
    case 'confirming':
      return state.record;
    case 'pending':
      return withConfirm ? state.record : undefined;
    case 'idle':
    case 'done':
    case 'error':
      return undefined;
    default:
      throw new Error(`Unknown status: ${state satisfies never}`);
  }
};

/**
 * The confirmation and result dialogs of a `useRecordAction`, for a trigger of your own, e.g. an item of a row menu
 * (which unmounts its items on close, so the hook and these dialogs must live outside it).
 */
export function RecordActionDialogs<RecordType extends RaRecord, Result>({
  action,
  confirmTitle,
  confirmContent,
  confirmLabel,
  confirmColor,
  titleTranslateOptions,
  contentTranslateOptions,
  renderResult,
  resultTitle,
}: RecordActionDialogsProps<RecordType, Result>) {
  const confirming = confirmingRecord(action, confirmTitle !== undefined);
  // Kept while the dialog fades out, so its text doesn't vanish.
  const [shownRecord, setShownRecord] = useState(confirming);
  if (confirming !== undefined && confirming !== shownRecord) {
    setShownRecord(confirming);
  }
  return (
    <span
      role="presentation"
      className={stopClicksClass}
      onClick={stopPropagation}
    >
      {confirmTitle === undefined ? null : (
        <Confirm
          isOpen={confirming !== undefined}
          loading={action.state.status === 'pending'}
          title={confirmTitle}
          content={
            typeof confirmContent === 'function'
              ? shownRecord === undefined
                ? null
                : confirmContent(shownRecord)
              : confirmContent
          }
          titleTranslateOptions={{ ...shownRecord, ...titleTranslateOptions }}
          contentTranslateOptions={{
            ...shownRecord,
            ...contentTranslateOptions,
          }}
          confirm={confirmLabel}
          confirmColor={confirmColor}
          onConfirm={action.confirm}
          onClose={action.close}
        />
      )}
      {renderResult === undefined ? null : (
        <ResultDialog
          action={action}
          renderResult={renderResult}
          resultTitle={resultTitle}
        />
      )}
    </span>
  );
}

export interface RecordActionButtonProps<
  RecordType extends RaRecord,
  Result,
  TDataProvider extends DataProvider,
>
  extends
    Omit<UseRecordActionOptions<RecordType, Result, TDataProvider>, 'confirm'>,
    Omit<RecordActionDialogsProps<RecordType, Result>, 'action'> {
  /** Translated. Also the result dialog's title unless `resultTitle` is given. */
  label: string;
  icon?: ReactNode;
  /** Only the icon, with the label as its tooltip: for table rows. */
  iconOnly?: boolean;
  disabled?: boolean;
  size?: ButtonProps['size'];
  variant?: ButtonProps['variant'];
  colorPalette?: ButtonProps['colorPalette'];
  className?: string;
}

/**
 * react-admin's `UpdateWithConfirmButton` (ra-ui-materialui 5.15.7, MIT) for any call, not only `update`: the same
 * `confirmTitle` / `confirmContent` / `*TranslateOptions` on the kit's `Confirm`, the click kept from the row.
 *
 * Runs an action on the record (the record context, or `record`) that is not a CRUD call: asks first when
 * `confirmTitle` is given, then shows `renderResult(result)` in a dialog that only its button closes, or notifies
 * `successMessage` (default `ra_park_ui.record_action.done`) when there is no result to show. Works as a toolbar
 * button and inside a DataTable row, whose row click it doesn't trigger.
 */
export function RecordActionButton<
  RecordType extends RaRecord = RaRecord,
  Result = unknown,
  TDataProvider extends DataProvider = DataProvider,
>({
  label,
  icon,
  iconOnly = false,
  disabled = false,
  size = 'sm',
  variant = 'outline',
  colorPalette,
  className,
  confirmTitle,
  confirmContent,
  confirmLabel,
  confirmColor,
  titleTranslateOptions,
  contentTranslateOptions,
  renderResult,
  resultTitle = label,
  successMessage = renderResult === undefined
    ? 'ra_park_ui.record_action.done'
    : undefined,
  ...options
}: RecordActionButtonProps<RecordType, Result, TDataProvider>) {
  const translate = useTranslate();
  const action = useRecordAction<RecordType, Result, TDataProvider>({
    ...options,
    successMessage,
    confirm: confirmTitle !== undefined,
  });
  const translatedLabel = translate(label, { _: label });
  const onClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    action.start();
  };
  const isDisabled =
    disabled ||
    action.record === undefined ||
    action.state.status === 'pending';
  return (
    <>
      {iconOnly ? (
        <IconButtonWithTooltip
          label={translatedLabel}
          size={size}
          colorPalette={colorPalette}
          className={className}
          disabled={isDisabled}
          onClick={onClick}
        >
          {icon}
        </IconButtonWithTooltip>
      ) : (
        <Button
          size={size}
          variant={variant}
          colorPalette={colorPalette}
          className={className}
          disabled={isDisabled}
          onClick={onClick}
        >
          {icon}
          {translatedLabel}
        </Button>
      )}
      <RecordActionDialogs
        action={action}
        confirmTitle={confirmTitle}
        confirmContent={confirmContent}
        confirmLabel={confirmLabel}
        confirmColor={confirmColor}
        titleTranslateOptions={titleTranslateOptions}
        contentTranslateOptions={contentTranslateOptions}
        renderResult={renderResult}
        resultTitle={resultTitle}
      />
    </>
  );
}
