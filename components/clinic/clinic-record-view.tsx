'use client';

import { useState, type ReactNode } from 'react';
import { FaEdit } from 'react-icons/fa';
import { Button } from '@/components';
import LabResultTable from '@/components/lab/lab-result-table';
import { ButtonVariantEnum } from '@/enum';
import { useClinicTemplates } from '@/hooks';
import type { IClinicRecord, IPatient } from '@/interfaces';
import { useAuth } from '@/providers';
import { canEditClinicRecord } from './clinic-changes';
import ClinicRecordChanges from './clinic-record-changes';
import ClinicRecordDrawer from './clinic-record.drawer';

interface ClinicRecordViewProps {
  record: IClinicRecord;
  patient: IPatient;
  /** Links shown beside Edit record, e.g. to the visit. */
  children?: ReactNode;
}

/** A saved record in full, with Edit record for the person who recorded it and administrators, and its changes. */
export default function ClinicRecordView({ record, patient, children }: ClinicRecordViewProps) {
  const templates = useClinicTemplates();
  const { user, effectiveRole } = useAuth();
  const [editing, setEditing] = useState(false);
  const schema = templates?.templates[record.kind];
  if (!schema) return <p className="text-xs text-ink-muted">Loading the record…</p>;

  const canEdit = canEditClinicRecord(record, user?.id, effectiveRole);

  return (
    <div className="flex flex-col gap-3">
      <LabResultTable
        item={{ resultData: record.data, resultFlags: record.flags, test: { resultSchema: schema } }}
        patient={patient}
      />
      {(canEdit || children) && (
        <div className="flex flex-wrap items-center gap-3">
          {canEdit && (
            <Button type="button" variant={ButtonVariantEnum.SECONDARY} onClick={() => setEditing(true)}>
              <FaEdit aria-hidden /> Edit record
            </Button>
          )}
          {children}
        </div>
      )}
      {record.amendedAt && <ClinicRecordChanges recordId={record.id} fields={schema.fields} />}
      {canEdit && (
        <ClinicRecordDrawer
          kind={null}
          record={editing ? record : null}
          patient={patient}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  );
}
