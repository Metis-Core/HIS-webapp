'use client';

import { Dropdown } from '@/components';
import { formatShortUntil } from '@/components/availability/availability-status';
import { AvailabilityStatusEnum } from '@/enum';
import { useDoctors } from '@/hooks';
import type { IDoctorSummary, IOption } from '@/interfaces';

const ANY: IOption = { label: 'Any available doctor', value: '' };
const AWAY: readonly AvailabilityStatusEnum[] = [AvailabilityStatusEnum.ON_LEAVE, AvailabilityStatusEnum.OUT_OF_OFFICE];

function busyNote(doctor: IDoctorSummary): string {
  if (doctor.availability !== AvailabilityStatusEnum.BUSY) return '';
  const until = formatShortUntil(doctor.availableAgainAt);
  return until ? ` (busy until ${until})` : ' (busy)';
}

const toOption = (doctor: IDoctorSummary): IOption => ({
  label: `Dr ${doctor.username}${busyNote(doctor)} · ${doctor.waiting} waiting`,
  value: doctor.id,
});

interface DoctorRequestProps {
  doctorId: string | undefined;
  onChange: (doctorId: string | undefined) => void;
}

/** For a patient who asks for a doctor by name: doctors away are left out; busy ones are marked so the patient can wait. */
export default function DoctorRequest({ doctorId, onChange }: DoctorRequestProps) {
  const { doctors, error } = useDoctors({ limit: 50 });
  const options: IOption[] = [ANY, ...doctors.filter((doctor) => !AWAY.includes(doctor.availability)).map(toOption)];
  // Without the list nobody can be picked by name, but check-in still goes ahead with any available doctor.
  const unavailable = Boolean(error) && doctors.length === 0;
  return (
    <div className="flex flex-col gap-1">
      <Dropdown
        label="Specific doctor (only if the patient asked for one)"
        options={options}
        value={options.find((o) => o.value === (doctorId ?? '')) ?? ANY}
        onChange={(value) => {
          const picked = Array.isArray(value) ? value[0] : value;
          onChange(picked?.value ? String(picked.value) : undefined);
        }}
      />
      <p className="text-xs text-ink-muted">
        {unavailable
          ? "Couldn't load the doctors, so only Any available doctor can be chosen. You can still check in."
          : 'The doctor is told straight away. Doctors on leave or out of office are not listed. Busy doctors are marked, so the patient can choose to wait.'}
      </p>
    </div>
  );
}
