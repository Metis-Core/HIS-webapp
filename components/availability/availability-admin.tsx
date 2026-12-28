'use client';

import { useState } from 'react';
import Segmented from '@/components/inputs/segmented';
import AvailabilityCalendar from './calendar/availability-calendar';
import StaffAvailabilityPanel from './staff-availability-panel';

type Mode = 'calendar' | 'now';

const MODES: { value: Mode; label: string }[] = [
  { value: 'calendar', label: 'Calendar' },
  { value: 'now', label: 'Right now' },
];

/** The administrators' availability tab: a planning calendar, or the live list of who is available now. */
export default function AvailabilityAdmin() {
  const [mode, setMode] = useState<Mode>('calendar');
  return (
    <div className="flex flex-col gap-4">
      <div className="w-64">
        <Segmented options={MODES} value={mode} onChange={setMode} />
      </div>
      {mode === 'calendar' ? <AvailabilityCalendar canManage /> : <StaffAvailabilityPanel canManage />}
    </div>
  );
}
