import {
  type RestorePlan,
  type RestorePlanOptions,
  type Revision,
  useRestoreRevision,
} from '../../core';
import { css } from 'park-ui-admin-kit/css';
import { History } from 'lucide-react';
import { useTranslate } from 'ra-core';
import { useState } from 'react';
import { Button, type ButtonProps } from '../ui/button';
import * as Dialog from '../ui/dialog';
import { Confirm } from './confirm';
import { KeptFieldsNote, RecordChangeList } from './record-changes';

const previewClass = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
  marginBlockStart: '2',
});
const changesClass = css({ maxH: '50vh', overflowY: 'auto' });

function RestorePreview({
  plan,
  resource,
  date,
}: {
  plan: RestorePlan;
  resource: string;
  date: string;
}) {
  const translate = useTranslate();
  return (
    <div className={previewClass}>
      <Dialog.Description>
        {translate('ra_park_ui.history.restore_content', {
          _: 'The record goes back to how it was on %{date}. The current version stays in the history.',
          date,
        })}
      </Dialog.Description>
      <RecordChangeList
        changes={plan.changes}
        resource={resource}
        className={changesClass}
      />
      <KeptFieldsNote fields={plan.keptFields} resource={resource} />
    </div>
  );
}

/**
 * Overwrite the record with a revision's data, after a confirmation that lists exactly what will change. The restore
 * itself becomes a new revision. Disabled when restoring would change nothing.
 */
export function RestoreRevisionButton({
  revision,
  missingFields,
  omitFields,
  label = 'ra_park_ui.history.restore',
  disabled,
  size = 'sm',
  variant = 'outline',
  className,
}: RestoreRevisionButtonProps) {
  const [isOpen, setOpen] = useState(false);
  const { restore, plan, isPending } = useRestoreRevision({
    missingFields,
    omitFields,
  });
  const translate = useTranslate();
  const date = revision.date.toLocaleString();
  const restorePlan = plan(revision);

  return (
    <>
      <Button
        size={size}
        variant={variant}
        className={className}
        disabled={
          disabled === true || isPending || restorePlan.changes.length === 0
        }
        onClick={() => setOpen(true)}
      >
        <History />
        {translate(label, { _: 'Restore this version' })}
      </Button>
      <Confirm
        isOpen={isOpen}
        loading={isPending}
        title="ra_park_ui.history.restore_title"
        content={
          <RestorePreview
            plan={restorePlan}
            resource={revision.resource}
            date={date}
          />
        }
        onClose={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false);
          restore(revision, {
            message: translate('ra_park_ui.history.restore_message', {
              _: 'Restored the version of %{date}',
              date,
            }),
          });
        }}
      />
    </>
  );
}

export interface RestoreRevisionButtonProps extends RestorePlanOptions {
  revision: Revision;
  label?: string;
  disabled?: boolean;
  size?: ButtonProps['size'];
  variant?: ButtonProps['variant'];
  className?: string;
}
