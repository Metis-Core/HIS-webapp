'use client';

import { useMemo, useState } from 'react';
import { format, isToday } from 'date-fns';
import { FaCalendarCheck, FaCalendarDay, FaCalendarTimes, FaClipboardList, FaSearch } from 'react-icons/fa';
import { DataTable, Dropdown, EmptyState, Input, Pill, Stats } from '@/components';
import { StatVariantEnum } from '@/enum';
import { AppointmentStatusEnum, AppointmentTypeEnum } from '@/enum/appointment.enum';
import { appointments, statusVariants, typeLabel } from '@/data/appointments';
import { initialsOf } from '@/data/queue';
import type { IOption } from '@/interfaces';

const statusOptions: IOption[] = [
  { label: 'All statuses', value: 'all' },
  ...Object.values(AppointmentStatusEnum).map((status) => ({ label: typeLabel(status), value: status })),
];

const typeOptions: IOption[] = [
  { label: 'All types', value: 'all' },
  ...Object.values(AppointmentTypeEnum).map((type) => ({ label: typeLabel(type), value: type })),
];

export default function AppointmentsPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<IOption>(statusOptions[0]);
  const [type, setType] = useState<IOption>(typeOptions[0]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return appointments
      .filter((appointment) => {
        if (status.value !== 'all' && appointment.status !== status.value) return false;
        if (type.value !== 'all' && appointment.type !== type.value) return false;
        if (query && !appointment.patientName.toLowerCase().includes(query)) return false;
        return true;
      })
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [search, status, type]);

  const stats = useMemo(
    () => [
      {
        label: "Today's appointments",
        value: appointments.filter((a) => isToday(a.date)).length,
        icon: FaCalendarDay,
        variant: StatVariantEnum.Green,
      },
      {
        label: 'Confirmed',
        value: appointments.filter((a) => a.status === AppointmentStatusEnum.CONFIRMED).length,
        icon: FaCalendarCheck,
        variant: StatVariantEnum.Blue,
      },
      {
        label: 'Completed',
        value: appointments.filter((a) => a.status === AppointmentStatusEnum.COMPLETED).length,
        icon: FaClipboardList,
        variant: StatVariantEnum.Emerald,
      },
      {
        label: 'Cancelled / No-show',
        value: appointments.filter(
          (a) => a.status === AppointmentStatusEnum.CANCELLED || a.status === AppointmentStatusEnum.NO_SHOW,
        ).length,
        icon: FaCalendarTimes,
        variant: StatVariantEnum.Amber,
      },
    ],
    [],
  );

  return (
    <div className="flex flex-col gap-8 py-4">
      <Stats items={stats} />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-60 flex-1">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2 text-xs text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient"
            className="pl-9"
          />
        </div>
        <div className="w-52">
          <Dropdown
            compact
            options={statusOptions}
            value={status}
            onChange={(value) => setStatus((Array.isArray(value) ? value[0] : value) ?? statusOptions[0])}
          />
        </div>
        <div className="w-52">
          <Dropdown
            compact
            options={typeOptions}
            value={type}
            onChange={(value) => setType((Array.isArray(value) ? value[0] : value) ?? typeOptions[0])}
          />
        </div>
      </div>

      <DataTable
        className="rounded-xl border border-line bg-surface-raised"
        rows={filtered}
        rowKey={(appointment) => appointment.id}
        rowClassName={() => 'align-top transition hover:bg-primary-soft/30'}
        empty={<EmptyState message="No appointments match your filters" icon={FaClipboardList} />}
        columns={[
          {
            key: 'patient',
            header: 'Patient',
            headerClassName: 'w-64',
            cell: (appointment) => (
              <>
                <p className="truncate font-medium text-ink">{appointment.patientName}</p>
                <p className="mt-1 truncate text-xs text-ink-muted">{appointment.phone}</p>
              </>
            ),
          },
          {
            key: 'date',
            header: 'Date & Time',
            headerClassName: 'w-44',
            className: 'whitespace-nowrap',
            cell: (appointment) => (
              <>
                <p className="font-medium text-ink">{format(appointment.date, 'dd MMM yyyy')}</p>
                <p className="text-xs text-ink-muted">
                  {format(appointment.date, 'HH:mm')} · {appointment.duration} min
                </p>
              </>
            ),
          },
          {
            key: 'doctor',
            header: 'Doctor',
            headerClassName: 'w-64',
            cell: (appointment) => (
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-white">
                  {initialsOf(appointment.doctor)}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{appointment.doctor}</p>
                  <p className="truncate text-xs text-ink-muted">{appointment.department}</p>
                </div>
              </div>
            ),
          },
          {
            key: 'type',
            header: 'Type',
            headerClassName: 'w-40',
            cell: (appointment) => <Pill>{typeLabel(appointment.type)}</Pill>,
          },
          {
            key: 'status',
            header: 'Status',
            headerClassName: 'w-36',
            className: 'whitespace-nowrap',
            cell: (appointment) => (
              <Pill variant={statusVariants[appointment.status]}>{typeLabel(appointment.status)}</Pill>
            ),
          },
        ]}
      />
    </div>
  );
}
