import { describe, expect, it } from 'vitest';
import { UserRoleEnum } from '@/enum';
import type { IClinicRecordRevision, ILabResultField } from '@/interfaces';
import { canEditClinicRecord, changedFields, revisionChanges } from './clinic-changes';

const fields: ILabResultField[] = [
  { key: 'gestation_weeks', label: 'Gestation', type: 'number', unit: 'weeks' },
  { key: 'weight_kg', label: 'Weight', type: 'number', unit: 'kg' },
  { key: 'risk', label: 'Risk status', type: 'select', options: ['Low risk', 'High risk, refer'] },
  { key: 'notes', label: 'Notes', type: 'text' },
];

const revision = (id: string, data: IClinicRecordRevision['data']): IClinicRecordRevision => ({
  id,
  recordId: 'r1',
  data,
  flags: null,
  reason: 'Corrected',
  editedById: 'n1',
  createdAt: new Date('2027-01-04T10:00:00Z'),
  updatedAt: new Date('2027-01-04T10:00:00Z'),
});

describe('changedFields', () => {
  it('lists only the values that differ, in form order, as old and new with labels and units', () => {
    expect(
      changedFields(
        fields,
        { risk: 'Low risk', gestation_weeks: 28, weight_kg: 61 },
        { gestation_weeks: 30, weight_kg: 61, risk: 'High risk, refer' },
      ),
    ).toEqual([
      { key: 'gestation_weeks', label: 'Gestation', before: '28 weeks', after: '30 weeks' },
      { key: 'risk', label: 'Risk status', before: 'Low risk', after: 'High risk, refer' },
    ]);
  });

  it('shows a dash, without the unit, for a value that was added or cleared', () => {
    expect(changedFields(fields, { notes: 'Seen with her sister' }, { weight_kg: 60 })).toEqual([
      { key: 'weight_kg', label: 'Weight', before: '—', after: '60 kg' },
      { key: 'notes', label: 'Notes', before: 'Seen with her sister', after: '—' },
    ]);
  });

  it('still lists a value whose field is no longer on the form, by its key', () => {
    expect(changedFields(fields, { old_field: 'Yes' }, {})).toEqual([
      { key: 'old_field', label: 'old_field', before: 'Yes', after: '—' },
    ]);
  });

  it('finds nothing when the values are the same', () => {
    expect(changedFields(fields, { gestation_weeks: 28 }, { gestation_weeks: 28 })).toEqual([]);
  });
});

describe('revisionChanges', () => {
  it('compares each earlier version with the next newer one, ending with the record as it is now', () => {
    const newest = revision('rev2', { gestation_weeks: 29, risk: 'Low risk' });
    const oldest = revision('rev1', { gestation_weeks: 28, risk: 'Low risk' });

    const result = revisionChanges(fields, { gestation_weeks: 29, risk: 'High risk, refer' }, [newest, oldest]);

    expect(result.map(({ revision: r, changes }) => [r.id, changes.map((c) => `${c.before} → ${c.after}`)])).toEqual([
      ['rev2', ['Low risk → High risk, refer']],
      ['rev1', ['28 weeks → 29 weeks']],
    ]);
  });
});

describe('canEditClinicRecord', () => {
  const record = { recordedById: 'n1' };

  it('lets the person who recorded it and administrators edit, and no one else', () => {
    expect(canEditClinicRecord(record, 'n1', UserRoleEnum.NURSE)).toBe(true);
    expect(canEditClinicRecord(record, 'a1', UserRoleEnum.ADMIN)).toBe(true);
    expect(canEditClinicRecord(record, 's1', UserRoleEnum.SUPER_ADMIN)).toBe(true);
    expect(canEditClinicRecord(record, 'n2', UserRoleEnum.NURSE)).toBe(false);
    expect(canEditClinicRecord(record, 'd1', UserRoleEnum.DOCTOR)).toBe(false);
    expect(canEditClinicRecord(record, undefined, null)).toBe(false);
  });
});
