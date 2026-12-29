import type { UserRoleEnum } from '@/enum';
import { displayValue } from '@/helpers/lab-results';
import { roleInGroup } from '@/helpers/role-groups';
import type {
  IClinicRecord,
  IClinicRecordRevision,
  ILabResultData,
  ILabResultField,
  LabResultValue,
} from '@/interfaces';

export interface IClinicFieldChange {
  key: string;
  label: string;
  before: string;
  after: string;
}

export interface IClinicRevisionChanges {
  revision: IClinicRecordRevision;
  changes: IClinicFieldChange[];
}

const shown = (value: LabResultValue | undefined, unit?: string) =>
  value === undefined || value === '' || !unit ? displayValue(value) : `${displayValue(value)} ${unit}`;

/** Fields whose value differs between two versions, in form order, with the form's labels and units. */
export function changedFields(
  fields: ILabResultField[],
  before: ILabResultData,
  after: ILabResultData,
): IClinicFieldChange[] {
  const known = new Set(fields.map((field) => field.key));
  const others = [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter((key) => !known.has(key))
    .map((key): Pick<ILabResultField, 'key' | 'label' | 'unit'> => ({ key, label: key }));
  return [...fields, ...others]
    .filter(({ key }) => before[key] !== after[key])
    .map(({ key, label, unit }) => ({ key, label, before: shown(before[key], unit), after: shown(after[key], unit) }));
}

/** What each change did: a revision holds the values before it, the next newer version (or the record) after it. */
export function revisionChanges(
  fields: ILabResultField[],
  current: ILabResultData,
  revisions: IClinicRecordRevision[],
): IClinicRevisionChanges[] {
  return revisions.map((revision, index) => ({
    revision,
    changes: changedFields(fields, revision.data, index === 0 ? current : revisions[index - 1].data),
  }));
}

/** Same rule as the API: the person who recorded it, or an administrator. */
export function canEditClinicRecord(
  record: Pick<IClinicRecord, 'recordedById'>,
  userId: string | undefined,
  role: UserRoleEnum | null | undefined,
): boolean {
  return roleInGroup(role, 'ADMINS') || (Boolean(userId) && record.recordedById === userId);
}
