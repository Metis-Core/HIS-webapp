import Link from 'next/link';
import { format } from 'date-fns';
import { FaEdit, FaEnvelope, FaEye, FaMapMarkerAlt, FaPhone, FaShieldAlt, FaTrash } from 'react-icons/fa';
import type { DataTableColumn } from '@/components';
import { patientFullName } from '@/data/patients';
import { PatientTypeEnum } from '@/enum/patient.enum';
import type { IPatient } from '@/interfaces/patient.interface';
import PatientAvatar from './patient-avatar';
import PatientTypePill from './patient-type-pill';

const actionBtn =
  'inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-muted transition hover:bg-surface hover:text-ink';

/** Registry columns; rows should carry `group` so the name highlights on hover. */
export function patientColumns({
  onEdit,
  onDelete,
}: {
  /** Omit to hide the edit action (only front desk and clinical staff may edit patients). */
  onEdit?: (patient: IPatient) => void;
  /** Omit to hide the delete action (only administrators may archive patients). */
  onDelete?: (patient: IPatient) => void;
}): DataTableColumn<IPatient>[] {
  return [
    {
      key: 'patient',
      header: 'Patient',
      headerClassName: 'pl-6',
      className: 'relative pl-6',
      cell: (patient) => (
        <>
          <span
            aria-hidden
            className={`absolute inset-y-0 left-0 w-0.5 ${patient.type === PatientTypeEnum.INPATIENT ? 'bg-info' : 'bg-normal'}`}
          />
          <Link href={`/patients/${patient.id}`} className="flex items-center gap-3">
            <PatientAvatar patient={patient} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink group-hover:text-brand">{patientFullName(patient)}</p>
              <p className="mt-0.5 font-mono text-xs text-ink-muted">MRN {patient.mrn ?? '—'}</p>
              {patient.dateOfBirth && (
                <p className="text-xs text-ink-muted">DOB {format(new Date(patient.dateOfBirth), 'dd MMM yyyy')}</p>
              )}
            </div>
          </Link>
        </>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      className: 'text-ink',
      cell: (patient) => (
        <div className="flex flex-col gap-1">
          {patient.phone && (
            <span className="inline-flex items-center gap-1.5">
              <FaPhone className="text-[10px] text-ink-muted" />
              {patient.phone}
            </span>
          )}
          {patient.email && (
            <span className="inline-flex items-center gap-1.5 text-ink-muted">
              <FaEnvelope className="text-[10px]" />
              {patient.email}
            </span>
          )}
          {!patient.phone && !patient.email && <span className="text-ink-muted">—</span>}
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      className: 'text-ink',
      cell: (patient) =>
        patient.city ? (
          <span className="inline-flex items-center gap-1.5">
            <FaMapMarkerAlt className="text-[10px] text-ink-muted" />
            {patient.city}
          </span>
        ) : (
          <span className="text-ink-muted">—</span>
        ),
    },
    {
      key: 'insurance',
      header: 'Insurance',
      cell: (patient) =>
        patient.insuranceProvider ? (
          <div className="flex flex-col">
            <span className="inline-flex items-center gap-1.5 text-ink">
              <FaShieldAlt className="text-[10px] text-brand" />
              {patient.insuranceProvider}
            </span>
            {patient.insurancePolicyNumber && (
              <span className="font-mono text-xs text-ink-muted">{patient.insurancePolicyNumber}</span>
            )}
          </div>
        ) : (
          <span className="text-ink-muted">Self-pay</span>
        ),
    },
    { key: 'type', header: 'Type', cell: (patient) => <PatientTypePill type={patient.type} /> },
    {
      key: 'registered',
      header: 'Registered',
      className: 'text-ink-muted',
      cell: (patient) => format(new Date(patient.createdAt), 'dd MMM yyyy'),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      cell: (patient) => (
        <div className="flex items-center justify-end gap-1">
          <Link href={`/patients/${patient.id}`} title="View" aria-label="View patient" className={actionBtn}>
            <FaEye />
          </Link>
          {onEdit && (
            <button
              type="button"
              title="Edit"
              aria-label="Edit patient"
              className={actionBtn}
              onClick={() => onEdit(patient)}
            >
              <FaEdit />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              title="Archive"
              aria-label="Archive patient"
              className={`${actionBtn} hover:bg-critical-soft hover:text-critical`}
              onClick={() => onDelete(patient)}
            >
              <FaTrash />
            </button>
          )}
        </div>
      ),
    },
  ];
}
