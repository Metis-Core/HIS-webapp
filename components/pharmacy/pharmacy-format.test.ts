import { describe, expect, it } from 'vitest';
import { DepartmentEnum, PrescriptionItemStatusEnum, PrescriptionStatusEnum } from '@/enum';
import type { IPrescription, IPrescriptionItem } from '@/interfaces';
import {
  PRESCRIPTION_STATUS_LABEL,
  clampQuantity,
  defaultDispenseStore,
  defaultQuantities,
  dispenseActionLabel,
  dispenseOutcome,
  dispenseRequests,
  dueAfter,
  givenText,
  notGivenText,
  requestedByMedicine,
  stillDue,
} from './pharmacy-format';

const item = (overrides: Partial<IPrescriptionItem> = {}) =>
  ({
    id: 'pi1',
    itemId: 'amoxicillin',
    quantity: 15,
    dispensedQuantity: 10,
    status: PrescriptionItemStatusEnum.PARTIAL,
    ...overrides,
  }) as IPrescriptionItem;

const prescription = (id: string, items: IPrescriptionItem[]) =>
  ({ id, status: PrescriptionStatusEnum.PARTIALLY_DISPENSED, items }) as IPrescription;

const amoxicillin = item();
const paracetamol = item({
  id: 'pi2',
  itemId: 'paracetamol',
  quantity: 20,
  dispensedQuantity: 0,
  status: PrescriptionItemStatusEnum.PENDING,
});
const given = item({
  id: 'pi3',
  itemId: 'ors',
  quantity: 2,
  dispensedQuantity: 2,
  status: PrescriptionItemStatusEnum.DISPENSED,
});

describe('still due', () => {
  it('counts what is left only while a medicine is open', () => {
    expect(stillDue(amoxicillin)).toBe(5);
    expect(stillDue(paracetamol)).toBe(20);
    expect(stillDue(given)).toBe(0);
    expect(stillDue(item({ status: PrescriptionItemStatusEnum.NOT_GIVEN }))).toBe(0);
    expect(stillDue(item({ status: PrescriptionItemStatusEnum.CANCELLED }))).toBe(0);
  });

  it('describes what was given and why the rest was not', () => {
    expect(givenText(amoxicillin)).toBe('10 of 15 given');
    expect(notGivenText(item({ status: PrescriptionItemStatusEnum.NOT_GIVEN, closedReason: 'Out of stock' }))).toBe(
      'Not given: Out of stock',
    );
    expect(notGivenText(amoxicillin)).toBeNull();
  });

  it('labels the dispense action by how far the prescription has gone', () => {
    expect(dispenseActionLabel(PrescriptionStatusEnum.PENDING)).toBe('Dispense');
    expect(dispenseActionLabel(PrescriptionStatusEnum.PARTIALLY_DISPENSED)).toBe('Dispense the rest');
  });

  it('reads a part-given prescription as Partly dispensed', () => {
    expect(PRESCRIPTION_STATUS_LABEL[PrescriptionStatusEnum.PARTIALLY_DISPENSED]).toBe('Partly dispensed');
  });
});

describe('quantities', () => {
  it('keeps a typed quantity to a whole number between 0 and what is still due', () => {
    expect(clampQuantity('3', 5)).toBe(3);
    expect(clampQuantity('9', 5)).toBe(5);
    expect(clampQuantity('2.7', 5)).toBe(2);
    expect(clampQuantity('-4', 5)).toBe(0);
    expect(clampQuantity('', 5)).toBe(0);
    expect(clampQuantity('ten', 5)).toBe(0);
    expect(clampQuantity(undefined, 5)).toBe(0);
  });

  it('starts every open medicine at what is still due', () => {
    expect(defaultQuantities([prescription('rx1', [amoxicillin, paracetamol, given])])).toEqual({
      pi1: '5',
      pi2: '20',
    });
  });

  it('sends only medicines above 0 and skips a prescription with nothing to give', () => {
    const requests = dispenseRequests(
      [prescription('rx1', [amoxicillin, paracetamol]), prescription('rx2', [item({ id: 'pi4' })])],
      { pi1: '3', pi2: '0', pi4: '' },
      'store-1',
      '  Rest on Friday  ',
    );

    expect(requests).toEqual([
      {
        id: 'rx1',
        dto: { storeId: 'store-1', notes: 'Rest on Friday', items: [{ prescriptionItemId: 'pi1', quantity: 3 }] },
      },
    ]);
  });

  it('says how much stays due after a part dispense', () => {
    const list = [prescription('rx1', [amoxicillin, paracetamol])];

    expect(dispenseOutcome(dueAfter(list, { pi1: '5', pi2: '20' }))).toBe('Dispensed');
    expect(dispenseOutcome(dueAfter(list, { pi1: '3', pi2: '20' }))).toBe('Part dispensed — 2 still due');
  });

  it('adds up the same medicine across prescriptions to check it against stock', () => {
    const again = item({ id: 'pi5', status: PrescriptionItemStatusEnum.PENDING, dispensedQuantity: 0 });

    expect(
      requestedByMedicine([prescription('rx1', [amoxicillin]), prescription('rx2', [again])], { pi1: '5', pi5: '4' }),
    ).toEqual(new Map([['amoxicillin', 9]]));
  });
});

describe('defaultDispenseStore', () => {
  const main = { id: 'main', department: DepartmentEnum.MAIN_PHARMACY };
  const ward = { id: 'ward', department: DepartmentEnum.INPATIENT_WARD };

  it("prefers the user's department store, then the main pharmacy store, then the only store", () => {
    expect(defaultDispenseStore([main, ward], DepartmentEnum.INPATIENT_WARD)).toBe('ward');
    expect(defaultDispenseStore([main, ward], DepartmentEnum.ADMINISTRATION)).toBe('main');
    expect(defaultDispenseStore([ward], null)).toBe('ward');
    expect(defaultDispenseStore([ward, { id: 'lab', department: DepartmentEnum.MAIN_LABORATORY }], null)).toBe('');
  });
});
