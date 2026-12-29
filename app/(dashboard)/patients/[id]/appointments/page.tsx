'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import PatientTimeline from '@/components/timeline/patient-timeline';
import { VisitTypeEnum } from '@/enum';

export default function PatientAppointmentsPage() {
  const params = useParams<{ id: string }>();
  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Appointments</h2>
        <p className="mt-1 text-xs text-ink-muted">
          Visits checked in as appointments, newest first. Click a visit to see its care pathway.
        </p>
      </div>
      <Suspense>
        <PatientTimeline
          patientId={params.id}
          visitType={VisitTypeEnum.APPOINTMENT}
          emptyMessage="No visits checked in as appointments."
        />
      </Suspense>
    </section>
  );
}
