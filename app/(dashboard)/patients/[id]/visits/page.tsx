'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';
import PatientTimeline from '@/components/timeline/patient-timeline';

export default function PatientVisitsPage() {
  const params = useParams<{ id: string }>();
  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Visits</h2>
        <p className="mt-1 text-xs text-ink-muted">Newest first. Click a visit to see its care pathway.</p>
      </div>
      <Suspense>
        <PatientTimeline patientId={params.id} />
      </Suspense>
    </section>
  );
}
