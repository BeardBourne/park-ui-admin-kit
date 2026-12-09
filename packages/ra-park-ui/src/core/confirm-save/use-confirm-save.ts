import { pick } from 'es-toolkit';
import { type RaRecord, useRecordContext, useSaveContext } from 'ra-core';
import { useState } from 'react';
import type { FieldValues } from 'react-hook-form';
import { diffRecords, type RecordChange } from '../history/diff-records';

/**
 * What saving `values` changes. Editing (the record has an id): the form's fields that differ from the record; a
 * record's value the form does not hold is not edited by it, so it is not reported as removed. Creating, a clone
 * included: every value.
 */
const changesToSave = (
  record: Partial<RaRecord> | undefined,
  values: FieldValues
): Array<RecordChange> =>
  diffRecords(
    record?.id === undefined ? {} : pick(record, Object.keys(values)),
    values
  );

/**
 * A save that asks first. Pass `request` as the form's `onSubmit` (ra-core's `<Form onSubmit>`): a submit then only
 * keeps the form's values, already validated, in `pending`, for a confirmation to show, with `changes`, what saving
 * them changes. `confirm` saves them through the save context (`<EditBase>`, `<CreateBase>`), as a submit would have,
 * and answers the server's field errors, if any, for `setSubmissionErrors`; `cancel` drops them and leaves the form as
 * it is.
 *
 * `record` is the form's, when given to the form rather than by the record context.
 *
 * ```tsx
 * const confirmSave = useConfirmSave();
 * <Form onSubmit={confirmSave.request}>
 *   …
 *   <MyDialog open={confirmSave.pending !== undefined} onCancel={confirmSave.cancel} onConfirm={confirmSave.confirm} />
 * </Form>
 * ```
 */
export const useConfirmSave = (options?: { record?: Partial<RaRecord> }) => {
  const { save, saving = false } = useSaveContext();
  const record = useRecordContext(options);
  const [pending, setPending] = useState<FieldValues>();
  return {
    /** The values waiting for a confirmation. */
    pending,
    /** What saving `pending` changes: on edit, the fields that differ from the record; on create, every value. */
    changes: pending === undefined ? undefined : changesToSave(record, pending),
    saving,
    request: (values: FieldValues) => setPending(values),
    cancel: () => setPending(undefined),
    confirm: (): Promise<unknown> =>
      pending === undefined || save === undefined
        ? Promise.resolve(undefined)
        : Promise.resolve(save(pending)).finally(() => setPending(undefined)),
  };
};

export type ConfirmSave = ReturnType<typeof useConfirmSave>;
