import type { IconType } from 'react-icons';
import {
  FaBaby,
  FaBan,
  FaBed,
  FaBullhorn,
  FaCheckCircle,
  FaClipboardCheck,
  FaExchangeAlt,
  FaFileInvoiceDollar,
  FaFlask,
  FaForward,
  FaHourglassHalf,
  FaPills,
  FaStethoscope,
  FaTooth,
  FaUserCheck,
  FaUserCog,
  FaUserMd,
  FaUserSlash,
  FaXRay,
} from 'react-icons/fa';
import { format, isSameDay } from 'date-fns';
import {
  DepartmentEnum,
  PillVariantEnum,
  QueueEntryStatusEnum,
  VisitIntentEnum,
  VisitStatusEnum,
  VisitTypeEnum,
} from '@/enum';
import type { IQueueEntryRecord, IVisitRecord } from '@/interfaces';

type Department = `${DepartmentEnum}`;

export interface StatusStyle {
  label: string;
  variant: PillVariantEnum;
  icon: IconType;
}

export const DEPARTMENT_LABEL: Record<DepartmentEnum, string> = {
  [DepartmentEnum.RECEPTION]: 'Reception',
  [DepartmentEnum.TRIAGE]: 'Triage',
  [DepartmentEnum.OUTPATIENT_CLINIC]: 'Consultation',
  [DepartmentEnum.INPATIENT_WARD]: 'Inpatient ward',
  [DepartmentEnum.MAIN_LABORATORY]: 'Laboratory',
  [DepartmentEnum.RADIOLOGY]: 'Radiology',
  [DepartmentEnum.DENTAL]: 'Dental',
  [DepartmentEnum.ANTENATAL]: 'Antenatal and immunization',
  [DepartmentEnum.MAIN_PHARMACY]: 'Pharmacy',
  [DepartmentEnum.FINANCE]: 'Billing',
  [DepartmentEnum.ADMINISTRATION]: 'Administration',
};

export const DEPARTMENT_ICON: Record<DepartmentEnum, IconType> = {
  [DepartmentEnum.RECEPTION]: FaUserCheck,
  [DepartmentEnum.TRIAGE]: FaClipboardCheck,
  [DepartmentEnum.OUTPATIENT_CLINIC]: FaStethoscope,
  [DepartmentEnum.INPATIENT_WARD]: FaBed,
  [DepartmentEnum.MAIN_LABORATORY]: FaFlask,
  [DepartmentEnum.RADIOLOGY]: FaXRay,
  [DepartmentEnum.DENTAL]: FaTooth,
  [DepartmentEnum.ANTENATAL]: FaBaby,
  [DepartmentEnum.MAIN_PHARMACY]: FaPills,
  [DepartmentEnum.FINANCE]: FaFileInvoiceDollar,
  [DepartmentEnum.ADMINISTRATION]: FaUserCog,
};

export const departmentLabel = (department: Department) => DEPARTMENT_LABEL[department as DepartmentEnum];
export const departmentIcon = (department: Department) => DEPARTMENT_ICON[department as DepartmentEnum];

export const VISIT_TYPE_LABEL: Record<VisitTypeEnum, string> = {
  [VisitTypeEnum.WALK_IN]: 'Walk-in',
  [VisitTypeEnum.APPOINTMENT]: 'Appointment',
  [VisitTypeEnum.EMERGENCY]: 'Emergency',
};

/** What the patient came for, in the words reception uses at check-in. */
const PURPOSE_LABEL: Record<VisitIntentEnum, string> = {
  [VisitIntentEnum.CONSULTATION]: 'Consultation',
  [VisitIntentEnum.EXAMINATION]: 'Triage',
  [VisitIntentEnum.LAB]: 'Lab tests',
  [VisitIntentEnum.RADIOLOGY]: 'Imaging',
  [VisitIntentEnum.DENTAL]: 'Dental',
  [VisitIntentEnum.ANTENATAL]: 'Antenatal visit',
  [VisitIntentEnum.IMMUNIZATION]: 'Immunization',
  [VisitIntentEnum.DELIVERY]: 'Giving birth',
  [VisitIntentEnum.POSTNATAL]: 'Postnatal visit',
  [VisitIntentEnum.PHARMACY]: 'Pharmacy',
  [VisitIntentEnum.SURGERY]: 'Procedure',
  [VisitIntentEnum.POSTOPERATIVE]: 'Post-operative care',
  [VisitIntentEnum.FOLLOWUP]: 'Follow-up',
  [VisitIntentEnum.BILLING]: 'Billing',
  [VisitIntentEnum.ADMISSION]: 'Admission',
};

const INTENTS: readonly string[] = Object.values(VisitIntentEnum);

const isReason = (value: unknown): value is VisitIntentEnum =>
  typeof value === 'string' && INTENTS.includes(value) && value !== VisitIntentEnum.EXAMINATION;

/** The reasons booked at check-in (triage is a step, not a reason); empty for visits that predate them. */
export function visitPurpose(visit: Pick<IVisitRecord, 'metadata'>): string[] {
  const intents = (visit.metadata as { initialIntents?: unknown } | null)?.initialIntents;
  if (!Array.isArray(intents)) return [];
  return [...new Set(intents.filter(isReason).map((intent) => PURPOSE_LABEL[intent]))];
}

const OPEN_STAGES: readonly QueueEntryStatusEnum[] = [
  QueueEntryStatusEnum.WAITING,
  QueueEntryStatusEnum.CALLED,
  QueueEntryStatusEnum.IN_SERVICE,
];

const REACHED_STAGES: readonly QueueEntryStatusEnum[] = [
  QueueEntryStatusEnum.CALLED,
  QueueEntryStatusEnum.IN_SERVICE,
  QueueEntryStatusEnum.COMPLETED,
  QueueEntryStatusEnum.TRANSFERRED,
];

type Stage = Pick<IQueueEntryRecord, 'department' | 'status' | 'sequenceNumber'>;

const inOrder = <T extends Stage>(entries: readonly T[] | undefined) =>
  [...(entries ?? [])].sort((a, b) => a.sequenceNumber - b.sequenceNumber);

/** Departments the patient was seen in, in pathway order; reception and stages still waiting or skipped are left out. */
export function visitedDepartments(entries: readonly Stage[] | undefined): Department[] {
  const seen = inOrder(entries)
    .filter((entry) => REACHED_STAGES.includes(entry.status))
    .map((entry): Department => entry.department)
    .filter((department) => department !== DepartmentEnum.RECEPTION);
  return [...new Set(seen)];
}

/** The first stage not finished yet, i.e. where the patient is now. */
export function currentStage<T extends Stage>(entries: readonly T[] | undefined): T | null {
  return inOrder(entries).find((entry) => OPEN_STAGES.includes(entry.status)) ?? null;
}

export type VisitState = 'in_progress' | 'completed' | 'cancelled' | 'no_show';

/** The API never advances a visit's own status, so an open visit is "in progress" while a stage is open. */
export function visitState(visit: Pick<IVisitRecord, 'status' | 'queueEntries'>): VisitState {
  if (visit.status === VisitStatusEnum.CANCELLED) return 'cancelled';
  if (visit.status === VisitStatusEnum.NO_SHOW) return 'no_show';
  return currentStage(visit.queueEntries) ? 'in_progress' : 'completed';
}

export const VISIT_STATE_STYLE: Record<VisitState, StatusStyle> = {
  in_progress: { label: 'In progress', variant: PillVariantEnum.INFO, icon: FaHourglassHalf },
  completed: { label: 'Completed', variant: PillVariantEnum.SUCCESS, icon: FaCheckCircle },
  cancelled: { label: 'Cancelled', variant: PillVariantEnum.DEFAULT, icon: FaBan },
  no_show: { label: 'No show', variant: PillVariantEnum.WARNING, icon: FaUserSlash },
};

export const STAGE_STATUS_STYLE: Record<QueueEntryStatusEnum, StatusStyle> = {
  [QueueEntryStatusEnum.WAITING]: { label: 'Waiting', variant: PillVariantEnum.WARNING, icon: FaHourglassHalf },
  [QueueEntryStatusEnum.CALLED]: { label: 'Called', variant: PillVariantEnum.INFO, icon: FaBullhorn },
  [QueueEntryStatusEnum.IN_SERVICE]: { label: 'In service', variant: PillVariantEnum.INFO, icon: FaUserMd },
  [QueueEntryStatusEnum.COMPLETED]: { label: 'Completed', variant: PillVariantEnum.SUCCESS, icon: FaCheckCircle },
  [QueueEntryStatusEnum.SKIPPED]: { label: 'Skipped', variant: PillVariantEnum.DEFAULT, icon: FaForward },
  [QueueEntryStatusEnum.TRANSFERRED]: { label: 'Transferred', variant: PillVariantEnum.DEFAULT, icon: FaExchangeAlt },
};

export const doctorLabel = (visit: Pick<IVisitRecord, 'assignedDoctor'>) =>
  visit.assignedDoctor?.username ? `Dr ${visit.assignedDoctor.username}` : null;

/** "14:05" on the day the visit started, "29 Dec, 08:10" on a later day (e.g. a ward stay). */
export function stageTime(value: string | Date, visitStart: string | Date): string {
  const at = new Date(value);
  return format(at, isSameDay(at, new Date(visitStart)) ? 'HH:mm' : 'dd MMM, HH:mm');
}
