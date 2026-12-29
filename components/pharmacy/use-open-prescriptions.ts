'use client';

import { MAX_PAGE_SIZE } from '@/helpers/pagination';
import { usePrescriptions } from '@/hooks';
import type { IPrescription } from '@/interfaces';
import { OPEN_PRESCRIPTION_STATUSES } from './pharmacy-format';

/** A patient's prescriptions with something still to hand over; rows and dialogs share the one request. */
export function useOpenPrescriptions(patientId: string | null | undefined) {
  // Without a patient id the filter would match everyone, so skip the request.
  return usePrescriptions(
    { patientId: patientId ?? undefined, status: OPEN_PRESCRIPTION_STATUSES, limit: MAX_PAGE_SIZE },
    { enabled: Boolean(patientId) },
  );
}

/**
 * The latest copies of these prescriptions while they are still open, so a drawer or dialog reflects what was just
 * dispensed or closed (and never sends it twice). Until the patient's list first loads, the copies passed in.
 */
export function useLivePrescriptions(snapshot: readonly IPrescription[]) {
  const open = useOpenPrescriptions(snapshot[0]?.patientId);
  const ids = new Set(snapshot.map((p) => p.id));
  const loaded = !open.isLoading && !(open.error && open.prescriptions.length === 0);
  return { ...open, prescriptions: loaded ? open.prescriptions.filter((p) => ids.has(p.id)) : [...snapshot] };
}
