'use client';

import { useMemo, useState } from 'react';
import { FaInfoCircle } from 'react-icons/fa';
import { toast } from 'sonner';
import { Button, Drawer, Input } from '@/components';
import LabResultField from '@/components/lab/result/lab-result-field';
import { ButtonVariantEnum } from '@/enum';
import { ClinicRecordKindEnum } from '@/enum/clinic.enum';
import { extractErrorMessage } from '@/helpers/errors';
import { groupFields } from '@/helpers/lab-results';
import { toastPromise } from '@/helpers/toast';
import { useClinicRecords, useClinicTemplates } from '@/hooks';
import type { IClinicRecord, ILabResultData, IPatient, LabResultValue } from '@/interfaces';
import { changedFields } from './clinic-changes';
import { fieldsFor, KIND_LABEL, vaccineDefaults } from './clinic-format';

const REASON_MIN_LENGTH = 3;

interface ClinicRecordDrawerProps {
  kind: ClinicRecordKindEnum | null;
  patient: IPatient;
  visitId?: string;
  /** A saved record to change instead of adding one; its kind, patient and visit stay as they are. */
  record?: IClinicRecord | null;
  onClose: () => void;
}

/** Antenatal, delivery, postnatal and immunization details, taken from the form the API serves. */
export default function ClinicRecordDrawer({ kind, patient, visitId, record, onClose }: ClinicRecordDrawerProps) {
  const formKind = record?.kind ?? kind;
  const title = !formKind ? 'Record' : record ? `Edit ${KIND_LABEL[formKind].toLowerCase()}` : KIND_LABEL[formKind];
  return (
    <Drawer open={formKind !== null} onClose={onClose} title={title} width="w-[640px]">
      {formKind && (
        <ClinicRecordForm
          key={record?.id ?? formKind}
          kind={formKind}
          patient={patient}
          visitId={visitId}
          record={record}
          onClose={onClose}
        />
      )}
    </Drawer>
  );
}

function ClinicRecordForm({
  kind,
  patient,
  visitId,
  record: saved,
  onClose,
}: Omit<ClinicRecordDrawerProps, 'kind'> & { kind: ClinicRecordKindEnum }) {
  const templates = useClinicTemplates();
  const { record, amend } = useClinicRecords({}, false);
  const [values, setValues] = useState<ILabResultData>(() => ({ ...saved?.data }));
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState<string>();
  const [unchanged, setUnchanged] = useState(false);
  const [busy, setBusy] = useState(false);

  const vaccine = useMemo(
    () => templates?.vaccines.find((v) => v.name === values.vaccine),
    [templates, values.vaccine],
  );
  const fields = useMemo(
    () => fieldsFor(kind, templates?.templates[kind]?.fields ?? [], vaccine),
    [kind, templates, vaccine],
  );

  const setValue = (key: string, value: LabResultValue | undefined) => {
    setUnchanged(false);
    setValues((current) => {
      const next = { ...current };
      if (value === undefined) delete next[key];
      else next[key] = value;
      if (kind === ClinicRecordKindEnum.IMMUNIZATION && key === 'vaccine') {
        const picked = templates?.vaccines.find((v) => v.name === value);
        const defaults = vaccineDefaults(picked);
        if (defaults.route) next.route = defaults.route;
        if (defaults.site) next.site = defaults.site;
        if (defaults.doses && !defaults.doses.includes(String(next.dose))) delete next.dose;
        if (defaults.doses?.length === 1) next.dose = defaults.doses[0];
      }
      return next;
    });
  };

  const saveChange = async (existing: IClinicRecord) => {
    const nothingChanged = changedFields(fields, existing.data, values).length === 0;
    const reasonTooShort = reason.trim().length < REASON_MIN_LENGTH;
    setUnchanged(nothingChanged);
    setReasonError(reasonTooShort ? 'Give a reason for the change' : undefined);
    if (nothingChanged || reasonTooShort) return;
    setBusy(true);
    const outcome = await toastPromise(amend(existing.id, { data: values, reason: reason.trim() }), {
      loading: 'Saving…',
      success: 'Record updated',
      error: "Couldn't save — retry",
    });
    setBusy(false);
    if (outcome.ok) onClose();
  };

  const submit = async () => {
    const missing = fields.filter((f) => f.required && values[f.key] === undefined);
    if (missing.length > 0) return toast.error(`Missing required: ${missing.map((f) => f.label).join(', ')}`);
    if (saved) return saveChange(saved);
    setBusy(true);
    try {
      await record({ patientId: patient.id, visitId, kind, data: values });
      toast.success(`${KIND_LABEL[kind]} saved`);
      onClose();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Couldn't save — retry"));
    } finally {
      setBusy(false);
    }
  };

  if (!templates) return <p className="text-sm text-ink-muted">Loading the form…</p>;

  const free = vaccine ? templates.national.includes(vaccine.name) : null;
  const chargeChanges =
    Boolean(saved?.visitId) &&
    kind === ClinicRecordKindEnum.IMMUNIZATION &&
    templates.vaccines.find((v) => v.name === saved?.data.vaccine)?.serviceCode !== vaccine?.serviceCode;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-ink">
        {patient.firstName} {patient.lastName}
        {patient.mrn && <span className="ml-2 text-xs text-ink-muted">{patient.mrn}</span>}
      </p>
      {vaccine && (
        <p className="rounded-lg bg-surface px-3 py-2 text-xs text-ink-muted">
          Schedule: {vaccine.schedule}.{' '}
          {free ? 'Free: national programme vaccine.' : 'Private vaccine: billed from Services.'}
          {chargeChanges &&
            ' The vaccine charge on this visit will change. A charge that is already paid stays on the bill.'}
        </p>
      )}
      {groupFields(fields).map(({ group, fields: groupList }) => (
        <fieldset key={group ?? 'fields'} className="flex flex-col gap-2">
          {group && <legend className="text-xs font-semibold uppercase text-ink-muted">{group}</legend>}
          <div className="grid grid-cols-2 gap-3">
            {groupList.map((field) => (
              <LabResultField
                key={field.key}
                field={field}
                value={values[field.key]}
                patient={patient}
                onChange={(value) => setValue(field.key, value)}
              />
            ))}
          </div>
        </fieldset>
      ))}
      {saved && (
        <Input
          label="Reason for the change"
          required
          maxLength={255}
          value={reason}
          error={reasonError}
          placeholder="e.g. Wrong batch number entered"
          onChange={(e) => {
            setReason(e.target.value);
            setReasonError(undefined);
          }}
        />
      )}
      {unchanged && (
        <p role="alert" className="flex items-center gap-2 rounded-lg bg-info-soft px-3 py-2 text-sm text-info">
          <FaInfoCircle aria-hidden className="h-4 w-4 shrink-0" /> Nothing changed
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant={ButtonVariantEnum.GHOST} onClick={onClose}>
          Cancel
        </Button>
        <Button type="button" variant={ButtonVariantEnum.PRIMARY} loading={busy} onClick={() => void submit()}>
          Save
        </Button>
      </div>
    </div>
  );
}
