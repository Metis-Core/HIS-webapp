import type { IconType } from 'react-icons';
import { FaAdjust, FaBan, FaCheckCircle, FaClock } from 'react-icons/fa';
import { DepartmentEnum, PillVariantEnum, PrescriptionItemStatusEnum, PrescriptionStatusEnum } from '@/enum';
import type { IDispensePrescriptionDto, IInventoryStore, IPrescription, IPrescriptionItem } from '@/interfaces';

/** Prescriptions with something still to hand over. */
export const OPEN_PRESCRIPTION_STATUSES = [PrescriptionStatusEnum.PENDING, PrescriptionStatusEnum.PARTIALLY_DISPENSED];

export const PRESCRIPTION_STATUS_LABEL: Record<PrescriptionStatusEnum, string> = {
  [PrescriptionStatusEnum.PENDING]: 'Pending',
  [PrescriptionStatusEnum.PARTIALLY_DISPENSED]: 'Partly dispensed',
  [PrescriptionStatusEnum.DISPENSED]: 'Dispensed',
  [PrescriptionStatusEnum.CANCELLED]: 'Cancelled',
};

export const PRESCRIPTION_STATUS_VARIANT: Record<PrescriptionStatusEnum, PillVariantEnum> = {
  [PrescriptionStatusEnum.PENDING]: PillVariantEnum.WARNING,
  [PrescriptionStatusEnum.PARTIALLY_DISPENSED]: PillVariantEnum.INFO,
  [PrescriptionStatusEnum.DISPENSED]: PillVariantEnum.SUCCESS,
  [PrescriptionStatusEnum.CANCELLED]: PillVariantEnum.DEFAULT,
};

export const PRESCRIPTION_STATUS_ICON: Record<PrescriptionStatusEnum, IconType> = {
  [PrescriptionStatusEnum.PENDING]: FaClock,
  [PrescriptionStatusEnum.PARTIALLY_DISPENSED]: FaAdjust,
  [PrescriptionStatusEnum.DISPENSED]: FaCheckCircle,
  [PrescriptionStatusEnum.CANCELLED]: FaBan,
};

type Quantities = Readonly<Record<string, string | number>>;
type ItemProgress = Pick<IPrescriptionItem, 'status' | 'quantity' | 'dispensedQuantity'>;

export const isOpenPrescription = (status: PrescriptionStatusEnum) => OPEN_PRESCRIPTION_STATUSES.includes(status);

/** "Dispense" until something is given, then "Dispense the rest". */
export const dispenseActionLabel = (prescriptions: readonly Pick<IPrescription, 'status'>[]) =>
  prescriptions.some((p) => p.status === PrescriptionStatusEnum.PARTIALLY_DISPENSED) ? 'Dispense the rest' : 'Dispense';

/** Units still to hand over; none once a medicine is given in full, cancelled or marked won't be given. */
export function stillDue(item: ItemProgress): number {
  const open = item.status === PrescriptionItemStatusEnum.PENDING || item.status === PrescriptionItemStatusEnum.PARTIAL;
  return open ? Math.max(item.quantity - item.dispensedQuantity, 0) : 0;
}

/** The medicines with something still to hand over, in prescription order. */
export const dueItems = <T extends ItemProgress>(prescriptions: readonly { items: readonly T[] }[]): T[] =>
  prescriptions.flatMap((p) => p.items.filter((i) => stillDue(i) > 0));

export const hasStillDue = (prescription: { items: readonly ItemProgress[] }) => dueItems([prescription]).length > 0;

/** e.g. "10 of 15 given". */
export const givenText = (item: Pick<IPrescriptionItem, 'quantity' | 'dispensedQuantity'>) =>
  `${item.dispensedQuantity} of ${item.quantity} given`;

/** "Not given: <reason>" for a medicine whose rest was marked won't be given, otherwise null. */
export function notGivenText(item: Pick<IPrescriptionItem, 'status' | 'closedReason'>): string | null {
  if (item.status !== PrescriptionItemStatusEnum.NOT_GIVEN) return null;
  return item.closedReason ? `Not given: ${item.closedReason}` : 'Not given';
}

/** A whole number from 0 up to what is still due; blanks and anything that is not a number count as 0. */
export function clampQuantity(value: string | number | undefined, max: number): number {
  const parsed = typeof value === 'number' ? value : Number((value ?? '').trim());
  if (!Number.isFinite(parsed)) return 0;
  return Math.min(Math.max(Math.floor(parsed), 0), Math.max(max, 0));
}

/** Each quantity box starts at what is still due. */
export function defaultQuantities(prescriptions: readonly IPrescription[]): Record<string, string> {
  return Object.fromEntries(dueItems(prescriptions).map((i) => [i.id, String(stillDue(i))]));
}

/** One request per prescription with at least one quantity above 0; medicines at 0 are left out. */
export function dispenseRequests(
  prescriptions: readonly IPrescription[],
  quantities: Quantities,
  storeId: string,
  notes = '',
): { id: string; dto: IDispensePrescriptionDto }[] {
  return prescriptions
    .map((p) => ({
      id: p.id,
      dto: {
        storeId,
        notes: notes.trim() || undefined,
        items: p.items
          .map((i) => ({ prescriptionItemId: i.id, quantity: clampQuantity(quantities[i.id], stillDue(i)) }))
          .filter((line) => line.quantity > 0),
      },
    }))
    .filter((request) => request.dto.items.length > 0);
}

/** Units still due once these quantities are handed over. */
export function dueAfter(prescriptions: readonly IPrescription[], quantities: Quantities): number {
  return prescriptions
    .flatMap((p) => p.items)
    .reduce((sum, i) => sum + stillDue(i) - clampQuantity(quantities[i.id], stillDue(i)), 0);
}

/** The message once dispensing succeeds. */
export const dispenseOutcome = (due: number) => (due > 0 ? `Part dispensed — ${due} still due` : 'Dispensed');

/** Units asked for per medicine across the panel, to compare with what the store holds. */
export function requestedByMedicine(prescriptions: readonly IPrescription[], quantities: Quantities) {
  const requested = new Map<string, number>();
  for (const i of prescriptions.flatMap((p) => p.items)) {
    const quantity = clampQuantity(quantities[i.id], stillDue(i));
    if (quantity > 0) requested.set(i.itemId, (requested.get(i.itemId) ?? 0) + quantity);
  }
  return requested;
}

/** e.g. "Only 8 in stock" when more is asked for than the store holds; null when there is enough. */
export function stockWarning(requested: number, onHand: number): string | null {
  if (requested <= onHand) return null;
  return onHand > 0 ? `Only ${onHand} in stock` : 'None in stock';
}

/** The main pharmacy store, else the only store; with several others the user must pick. */
export function defaultDispenseStore(stores: readonly Pick<IInventoryStore, 'id' | 'department'>[]): string {
  const main = stores.find((s) => s.department === DepartmentEnum.MAIN_PHARMACY);
  return (main ?? (stores.length === 1 ? stores[0] : undefined))?.id ?? '';
}
