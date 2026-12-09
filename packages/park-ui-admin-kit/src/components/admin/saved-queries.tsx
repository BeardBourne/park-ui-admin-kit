// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
/* eslint-disable @typescript-eslint/no-unsafe-assignment -- ra-core's list context types filter values as any */
import { Portal } from '@ark-ui/react/portal';
import { css } from 'park-ui-admin-kit/css';
import { isEqual } from 'es-toolkit';
import {
  extractValidSavedQueries,
  useListContext,
  useSavedQueries,
  useTranslate,
} from 'ra-core';
import { type SubmitEvent, useId, useRef, useState } from 'react';
import { Button } from '../ui/button';
import { CloseButton } from '../ui/close-button';
import * as Dialog from '../ui/dialog';
import * as Field from '../ui/field';
import { Input } from '../ui/input';

const form = css({ w: 'full' });

/** The list's current query, in the shape a saved query stores. */
const useCurrentQuery = () => {
  const { filterValues, displayedFilters, sort, perPage } = useListContext();
  return { filter: filterValues, sort, perPage, displayedFilters };
};

/**
 * Dialog for saving the current list view query (filters, sort, pagination) as a named saved query.
 *
 * Used by FilterButton in the List view.
 */
export function AddSavedQueryDialog({
  open,
  onClose,
}: AddSavedQueryDialogProps) {
  const translate = useTranslate();
  const { resource } = useListContext();
  const currentQuery = useCurrentQuery();
  const [savedQueries, setSavedQueries] = useSavedQueries(resource);
  const [queryName, setQueryName] = useState('');
  const formId = useId();

  const addQuery = () => {
    setSavedQueries([
      ...extractValidSavedQueries(savedQueries),
      { label: queryName, value: currentQuery },
    ]);
    setQueryName('');
    onClose();
  };

  const handleFormSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    addQuery();
  };

  return (
    <Dialog.Root open={open} onOpenChange={() => onClose()}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>
                {translate('ra.saved_queries.new_dialog_title', {
                  _: 'Save current query as',
                })}
              </Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <form id={formId} className={form} onSubmit={handleFormSubmit}>
                <Field.Root>
                  <Field.Label>
                    {translate('ra.saved_queries.query_name', {
                      _: 'Query name',
                    })}
                  </Field.Label>
                  <Input
                    value={queryName}
                    onChange={(event) => setQueryName(event.target.value)}
                  />
                </Field.Root>
              </form>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="outline" onClick={onClose}>
                {translate('ra.action.cancel')}
              </Button>
              <Button type="submit" form={formId}>
                {translate('ra.action.save')}
              </Button>
            </Dialog.Footer>
            <Dialog.CloseTrigger asChild>
              <CloseButton />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

/** Dialog for removing the current query from the user's saved queries. */
export function RemoveSavedQueryDialog({
  open,
  onClose,
}: RemoveSavedQueryDialogProps) {
  const translate = useTranslate();
  const { resource } = useListContext();
  const currentQuery = useCurrentQuery();
  const [savedQueries, setSavedQueries] = useSavedQueries(resource);
  const confirmButton = useRef<HTMLButtonElement>(null);

  const removeQuery = () => {
    setSavedQueries(
      extractValidSavedQueries(savedQueries).filter(
        (savedQuery) => !isEqual(savedQuery.value, currentQuery)
      )
    );
    onClose();
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={() => onClose()}
      initialFocusEl={() => confirmButton.current}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>
                {translate('ra.saved_queries.remove_dialog_title', {
                  _: 'Remove saved query?',
                })}
              </Dialog.Title>
              <Dialog.Description>
                {translate('ra.saved_queries.remove_message', {
                  _: 'Are you sure you want to remove that item from your list of saved queries?',
                })}
              </Dialog.Description>
            </Dialog.Header>
            <Dialog.Footer>
              <Button variant="outline" onClick={onClose}>
                {translate('ra.action.cancel')}
              </Button>
              <Button onClick={removeQuery} ref={confirmButton}>
                {translate('ra.action.confirm')}
              </Button>
            </Dialog.Footer>
            <Dialog.CloseTrigger asChild>
              <CloseButton />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

export interface AddSavedQueryDialogProps {
  open: boolean;
  onClose: () => void;
}

export type RemoveSavedQueryDialogProps = AddSavedQueryDialogProps;
