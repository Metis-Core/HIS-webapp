'use client';

import { useMemo } from 'react';
import { format } from 'date-fns';
import { useClinicRecord } from '@/hooks/clinic.hook';
import type { ILabResultField } from '@/interfaces';
import { revisionChanges } from './clinic-changes';

/** Every change made to a saved record, newest first: who, when, why, and each value as old → new. */
export default function ClinicRecordChanges({ recordId, fields }: { recordId: string; fields: ILabResultField[] }) {
  const { record, isLoading } = useClinicRecord(recordId);
  const entries = useMemo(
    () => (record ? revisionChanges(fields, record.data, record.revisions) : []),
    [fields, record],
  );

  return (
    <section className="flex flex-col gap-2 border-t border-line pt-3">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Changes</h3>
      {isLoading && <p className="text-xs text-ink-muted">Loading the changes…</p>}
      <ol className="flex flex-col gap-3">
        {entries.map(({ revision, changes }) => (
          <li key={revision.id} className="flex flex-col gap-1 text-xs">
            <p className="text-ink-muted">
              {format(new Date(revision.createdAt), 'd MMM yyyy, HH:mm')} ·{' '}
              {revision.editedBy?.username ?? 'Unknown user'}
            </p>
            <p className="text-ink">Reason: {revision.reason}</p>
            <ul className="flex flex-col gap-0.5">
              {changes.map((change) => (
                <li key={change.key} className="text-ink">
                  <span className="text-ink-muted">{change.label}:</span> {change.before} → {change.after}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
