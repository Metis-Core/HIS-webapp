import { format, isSameDay } from 'date-fns';
import { VISIT_TYPE_LABEL } from '@/components/timeline/visit-format';
import type { IActiveVisit } from '@/interfaces';

export type VisitLinkTone = 'checking' | 'linked' | 'walk-in' | 'failed';

export interface VisitLink {
  tone: VisitLinkTone;
  text: string;
  /** Set when the API would refuse this doctor because the visit belongs to another doctor. */
  warning: string | null;
}

export interface VisitLinkInput {
  /** The visit the queue passed in the URL. */
  queueVisitId: string | null;
  /** The patient's open visit: `undefined` while loading, `null` when they have none. */
  openVisit: Pick<IActiveVisit, 'id' | 'createdAt' | 'visitType' | 'assignedDoctorId'> | null | undefined;
  lookupFailed: boolean;
  /** The signed-in doctor; left out for administrators, who may take a patient over. */
  doctorId?: string | null;
  now?: Date;
}

export const WALK_IN_NOTICE =
  'No open visit: a walk-in visit will be opened for this patient and the consultation fee billed.';

export const ASSIGNED_ELSEWHERE =
  'This patient is assigned to another doctor. Only that doctor or an administrator can start their consultation.';

const checkedIn = (at: Date, now: Date) =>
  isSameDay(at, now) ? `at ${format(at, 'HH:mm')}` : `on ${format(at, 'd MMM')} at ${format(at, 'HH:mm')}`;

/** Which visit a new consultation joins, in the words the doctor sees under the patient. */
export function visitLink({
  queueVisitId,
  openVisit,
  lookupFailed,
  doctorId = null,
  now = new Date(),
}: VisitLinkInput): VisitLink {
  const joined = openVisit && (!queueVisitId || openVisit.id === queueVisitId) ? openVisit : null;
  if (joined) {
    const type = VISIT_TYPE_LABEL[joined.visitType];
    const takenElsewhere = Boolean(doctorId && joined.assignedDoctorId && joined.assignedDoctorId !== doctorId);
    return {
      tone: 'linked',
      text: `Linked to the visit checked in ${checkedIn(new Date(joined.createdAt), now)}${type ? ` (${type})` : ''}`,
      warning: takenElsewhere ? ASSIGNED_ELSEWHERE : null,
    };
  }
  if (queueVisitId) return { tone: 'linked', text: 'Linked to the visit from the queue', warning: null };
  if (lookupFailed) return { tone: 'failed', text: "Couldn't check for an open visit.", warning: null };
  if (openVisit === undefined) return { tone: 'checking', text: 'Checking for an open visit…', warning: null };
  return { tone: 'walk-in', text: WALK_IN_NOTICE, warning: null };
}
