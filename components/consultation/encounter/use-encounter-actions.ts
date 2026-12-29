'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useSWRConfig } from 'swr';
import consultationsService from '@/helpers/consultations.service';
import { toastPromise } from '@/helpers/toast';
import type { ICompleteConsultationDto } from '@/interfaces';
import type { Encounter } from './use-encounter';

const isClinicalKey = (key: unknown) =>
  typeof key === 'string' &&
  ['/consultations', '/lab', '/pharmacy', '/queue', '/admissions'].some((p) => key.startsWith(p));

const signedMessage = (dto: ICompleteConsultationDto) => {
  if (dto.admission) return `Signed — admitted to ${dto.admission.ward}`;
  if (dto.nextIntents?.length) return `Signed — routed to ${dto.nextIntents.join(', ')}`;
  return 'Encounter signed — sent to billing';
};

/** Sign (complete) and cancel (with an optional reason), each refreshing every list the encounter affects. */
export function useEncounterActions({ consultation, form, mutate }: Encounter) {
  const { mutate: globalMutate } = useSWRConfig();
  const [signing, setSigning] = useState(false);
  const refresh = async () => {
    await mutate();
    await globalMutate(isClinicalKey);
  };

  const sign = async (dto: ICompleteConsultationDto): Promise<boolean> => {
    if (!consultation) return false;
    setSigning(true);
    try {
      // Never sign over unsaved notes.
      if (form.isDirty && !(await form.saveNow())) {
        toast.error('Save the encounter before signing');
        return false;
      }
      const signed = await toastPromise(consultationsService.complete(consultation.id, dto), {
        loading: 'Signing…',
        success: signedMessage(dto),
        error: "Couldn't sign — retry",
      });
      if (!signed.ok) return false;
      await refresh();
      return true;
    } finally {
      setSigning(false);
    }
  };

  const cancel = async (reason?: string): Promise<boolean> => {
    if (!consultation) return false;
    const cancelled = await toastPromise(consultationsService.cancel(consultation.id, { reason }), {
      loading: 'Cancelling…',
      success: 'Consultation cancelled',
      error: "Couldn't cancel — retry",
    });
    if (cancelled.ok) await refresh();
    return cancelled.ok;
  };

  return { sign, cancel, signing };
}
