'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  FaArrowLeft,
  FaCircleNotch,
  FaDoorOpen,
  FaExclamationTriangle,
  FaLink,
  FaLock,
  FaStethoscope,
} from 'react-icons/fa';
import { Button, Input, PageHeader, Pill } from '@/components';
import PatientContextPanel from '@/components/consultation/patient-context.panel';
import DoctorSearchSelect from '@/components/consultation/encounter/doctor-search-select';
import EncounterFields, { EncounterHeaderFields } from '@/components/consultation/encounter/encounter-fields';
import {
  EMPTY_ENCOUNTER,
  EXAM_AND_ASSESSMENT_LABEL,
  codedDiagnoses,
  type EncounterValues,
} from '@/components/consultation/encounter/encounter-values';
import PatientSearchSelect from '@/components/queue/patient-search-select';
import { ButtonVariantEnum, PillVariantEnum } from '@/enum';
import { RoleGroups, roleInGroup } from '@/helpers/role-groups';
import { toastPromise } from '@/helpers/toast';
import { useConsultations, usePatient } from '@/hooks';
import { useActiveVisit } from '@/hooks/visits.hook';
import type { ICreateConsultationDto, IDoctorSummary, IPatient } from '@/interfaces';
import { useAuth } from '@/providers';
import { visitLink, type VisitLinkTone } from './visit-link';

const LINK_STYLE: Record<VisitLinkTone, { icon: typeof FaLink; className: string }> = {
  checking: { icon: FaCircleNotch, className: 'bg-surface text-ink-muted' },
  linked: { icon: FaLink, className: 'bg-info-soft text-info' },
  'walk-in': { icon: FaDoorOpen, className: 'bg-watch-soft text-watch' },
  failed: { icon: FaExclamationTriangle, className: 'bg-critical-soft text-critical' },
};

const optional = (value: string) => value.trim() || undefined;

const toPayload = (v: EncounterValues, patientId: string, visitId: string | null, doctor: IDoctorSummary | null) =>
  ({
    patientId,
    doctorId: doctor?.id,
    visitId: visitId ?? undefined,
    chiefComplaint: v.chiefComplaint.trim(),
    type: v.type,
    department: v.department,
    historyOfPresentIllness: optional(v.historyOfPresentIllness),
    examinationAndAssessment: optional(v.examinationAndAssessment),
    diagnosis: optional(v.diagnosis),
    diagnoses: codedDiagnoses(v.diagnoses),
    plan: optional(v.plan),
    notes: optional(v.notes),
  }) satisfies ICreateConsultationDto;

export default function NewConsultationForm() {
  const router = useRouter();
  const params = useSearchParams();
  const prefillPatientId = params.get('patientId');
  const prefillVisitId = params.get('visitId');
  const { user, effectiveRole } = useAuth();
  const isAdmin = Boolean(user && (RoleGroups.ADMINS as readonly string[]).includes(user.role));
  // The API lets only doctors and administrators open a consultation.
  const canCreate = roleInGroup(effectiveRole, 'PROVIDERS');

  const [values, setValues] = useState<EncounterValues>(EMPTY_ENCOUNTER);
  const [pickedPatient, setPickedPatient] = useState<IPatient | null>(null);
  const [doctor, setDoctor] = useState<IDoctorSummary | null>(null);
  const [busy, setBusy] = useState(false);
  const { createConsultation } = useConsultations({ limit: 1 });
  // A prefilled patient is loaded by id; otherwise patients are found by server-side search.
  const { patient: prefillPatient } = usePatient(prefillPatientId);
  const patient = pickedPatient ?? (prefillPatientId ? (prefillPatient ?? null) : null);
  const { visit: openVisit, error: visitLookupError } = useActiveVisit(patient?.id);
  const link = patient
    ? visitLink({
        queueVisitId: prefillVisitId,
        openVisit,
        lookupFailed: Boolean(visitLookupError),
        doctorId: isAdmin ? null : user?.id,
      })
    : null;
  const linkedVisitId = prefillVisitId ?? openVisit?.id ?? null;

  const set = <K extends keyof EncounterValues>(key: K, value: EncounterValues[K]) =>
    setValues((s) => ({ ...s, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient || !values.chiefComplaint.trim()) return void toast.error('Patient and chief complaint are required');
    if (isAdmin && !doctor) return void toast.error('Pick the doctor this consultation is for');
    setBusy(true);
    const result = await toastPromise(createConsultation(toPayload(values, patient.id, linkedVisitId, doctor)), {
      loading: 'Creating consultation…',
      success: 'Consultation created',
      error: "Couldn't create — retry",
    });
    setBusy(false);
    if (result.ok) router.replace(`/consultations/${result.value.id}`);
  };

  const backLink = (
    <Link
      href="/consultations"
      className="inline-flex w-fit items-center gap-2 text-xs font-medium text-ink-muted hover:text-ink"
    >
      <FaArrowLeft className="text-[10px]" />
      Back to consultations
    </Link>
  );

  if (!canCreate) {
    return (
      <div className="flex flex-col gap-5">
        {backLink}
        <p className="flex items-center gap-2 rounded-lg bg-info-soft px-3 py-2 text-sm text-info">
          <FaLock aria-hidden className="shrink-0 text-xs" />
          Only doctors and administrators can start a consultation.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {backLink}
      <PageHeader
        title="New consultation"
        description={`Document the visit — chief complaint, ${EXAM_AND_ASSESSMENT_LABEL.toLowerCase()}, diagnoses, plan.`}
        action={prefillVisitId ? <Pill variant={PillVariantEnum.INFO}>Linked to visit queue</Pill> : undefined}
      />
      <div className="grid gap-5 lg:grid-cols-12">
        <form onSubmit={submit} className="flex flex-col gap-4 lg:col-span-7">
          <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface-raised p-5">
            <h2 className="text-sm font-semibold text-ink">Encounter</h2>
            <div className="grid grid-cols-2 gap-3">
              <PatientSearchSelect value={patient} onChange={setPickedPatient} isDisabled={Boolean(prefillPatientId)} />
              {isAdmin && <DoctorSearchSelect value={doctor} onChange={setDoctor} />}
            </div>
            {link && <VisitLinkNotice tone={link.tone} text={link.text} warning={link.warning} />}
            <EncounterHeaderFields values={values} set={set} />
            <Input
              label="Chief complaint"
              required
              value={values.chiefComplaint}
              onChange={(e) => set('chiefComplaint', e.target.value)}
            />
          </section>
          <section className="flex flex-col gap-3 rounded-lg border border-line bg-surface-raised p-5">
            <h2 className="text-sm font-semibold text-ink">History, assessment &amp; plan</h2>
            <EncounterFields values={values} set={set} />
          </section>
          <div className="flex justify-end gap-2">
            <Button type="button" variant={ButtonVariantEnum.GHOST} onClick={() => router.push('/consultations')}>
              Cancel
            </Button>
            <Button type="submit" variant={ButtonVariantEnum.PRIMARY} loading={busy}>
              <FaStethoscope className="text-xs" />
              Create consultation
            </Button>
          </div>
        </form>
        <aside className="flex flex-col gap-4 lg:col-span-5">
          <PatientContextPanel patient={patient} visitId={linkedVisitId} consultationId={null} />
        </aside>
      </div>
    </div>
  );
}

function VisitLinkNotice({ tone, text, warning }: { tone: VisitLinkTone; text: string; warning: string | null }) {
  const { icon: Icon, className } = LINK_STYLE[tone];
  return (
    <div className="flex flex-col gap-1.5" aria-live="polite">
      <p className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${className}`}>
        <Icon aria-hidden className={`shrink-0 text-xs ${tone === 'checking' ? 'animate-spin' : ''}`} />
        {text}
      </p>
      {warning && (
        <p className="flex items-center gap-2 rounded-lg bg-critical-soft px-3 py-2 text-sm text-critical">
          <FaExclamationTriangle aria-hidden className="shrink-0 text-xs" />
          {warning}
        </p>
      )}
    </div>
  );
}
