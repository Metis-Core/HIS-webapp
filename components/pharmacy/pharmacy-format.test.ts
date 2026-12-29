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
  dueItems,
  givenText,
  hasStillDue,
  notGivenText,
  requestedByMedicine,
  stillDue,
  stockWarning,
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

  it('lists only the medicines with something left to hand over', () => {
    const rx = prescription('rx1', [amoxicillin, paracetamol, given]);

    expect(dueItems([rx]).map((i) => i.id)).toEqual(['pi1', 'pi2']);
    expect(hasStillDue(rx)).toBe(true);
    expect(hasStillDue(prescription('rx2', [given]))).toBe(false);
  });

  it('labels the dispense action by how far the prescriptions have gone', () => {
    const pending = { status: PrescriptionStatusEnum.PENDING };
    const partly = { status: PrescriptionStatusEnum.PARTIALLY_DISPENSED };

    expect(dispenseActionLabel([pending])).toBe('Dispense');
    expect(dispenseActionLabel([partly])).toBe('Dispense the rest');
    expect(dispenseActionLabel([pending, partly])).toBe('Dispense the rest');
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

  it('sends nothing when every box is 0', () => {
    expect(dispenseRequests([prescription('rx1', [amoxicillin, paracetamol])], { pi1: '0', pi2: '0' }, 's')).toEqual(
      [],
    );
  });

  it('never sends more than is still due', () => {
    const [request] = dispenseRequests([prescription('rx1', [amoxicillin])], { pi1: '50' }, 'store-1');

    expect(request.dto).toEqual({ storeId: 'store-1', items: [{ prescriptionItemId: 'pi1', quantity: 5 }] });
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

describe('stock', () => {
  it('warns only when more is asked for than the store holds', () => {
    expect(stockWarning(5, 8)).toBeNull();
    expect(stockWarning(8, 8)).toBeNull();
    expect(stockWarning(9, 8)).toBe('Only 8 in stock');
    expect(stockWarning(1, 0)).toBe('None in stock');
  });

  it('starts on the main pharmacy store, else the only store, else asks', () => {
    const main = { id: 'main', department: DepartmentEnum.MAIN_PHARMACY };
    const ward = { id: 'ward', department: DepartmentEnum.INPATIENT_WARD };
    const lab = { id: 'lab', department: DepartmentEnum.MAIN_LABORATORY };

    expect(defaultDispenseStore([ward, main])).toBe('main');
    expect(defaultDispenseStore([ward])).toBe('ward');
    expect(defaultDispenseStore([ward, lab])).toBe('');
    expect(defaultDispenseStore([])).toBe('');
  });
});
