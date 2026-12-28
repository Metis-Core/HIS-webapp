import type { IconType } from 'react-icons';
import { FaBan, FaCheckCircle, FaHourglassHalf } from 'react-icons/fa';
import { InvoiceStatusEnum, PaymentMethodEnum, PaymentStatusEnum, PillVariantEnum } from '@/enum';

/** The deepest discount a catalogue minimum allows, as a percent of the price (one decimal). */
export const maxDiscountPercent = (price: number, minimum: number | null | undefined): number =>
  minimum == null || price <= 0 || minimum >= price ? 0 : Math.round(((price - minimum) / price) * 1000) / 10;

/** The minimum a discount percent implies, rounded up so it never exceeds that percent. */
export const minimumForDiscount = (price: number, percent: number): number =>
  Math.max(0, Math.ceil(price * (1 - Math.min(Math.max(percent, 0), 100) / 100)));

/** The lowest unit price a charge may be billed at; no minimum locks it at its list price. */
export const chargeFloor = (charge: { listUnitPrice: number; minUnitPrice: number | null }) =>
  charge.minUnitPrice ?? charge.listUnitPrice;

/** A blank minimum field means "no discount allowed", sent to the API as null. */
export const minimumPayload = (value: string): number | null => (value.trim() === '' ? null : Number(value));

export const INVOICE_STATUS_LABEL: Record<InvoiceStatusEnum, string> = {
  [InvoiceStatusEnum.UNPAID]: 'Unpaid',
  [InvoiceStatusEnum.PARTIALLY_PAID]: 'Part paid',
  [InvoiceStatusEnum.PAID]: 'Paid',
};

export const INVOICE_STATUS_VARIANT: Record<InvoiceStatusEnum, PillVariantEnum> = {
  [InvoiceStatusEnum.UNPAID]: PillVariantEnum.WARNING,
  [InvoiceStatusEnum.PARTIALLY_PAID]: PillVariantEnum.INFO,
  [InvoiceStatusEnum.PAID]: PillVariantEnum.SUCCESS,
};

export const INVOICE_STATUS_ICON: Record<InvoiceStatusEnum, IconType> = {
  [InvoiceStatusEnum.UNPAID]: FaHourglassHalf,
  [InvoiceStatusEnum.PARTIALLY_PAID]: FaHourglassHalf,
  [InvoiceStatusEnum.PAID]: FaCheckCircle,
};

export const METHOD_LABEL: Record<PaymentMethodEnum, string> = {
  [PaymentMethodEnum.CASH]: 'Cash',
  [PaymentMethodEnum.MOBILE_MONEY]: 'Mobile money',
  [PaymentMethodEnum.CARD]: 'Card',
  [PaymentMethodEnum.INSURANCE]: 'Insurance',
};

export const REFERENCE_REQUIRED: readonly PaymentMethodEnum[] = [
  PaymentMethodEnum.MOBILE_MONEY,
  PaymentMethodEnum.CARD,
  PaymentMethodEnum.INSURANCE,
];

export const PAYMENT_STATUS_VARIANT: Record<PaymentStatusEnum, PillVariantEnum> = {
  [PaymentStatusEnum.RECORDED]: PillVariantEnum.SUCCESS,
  [PaymentStatusEnum.VOIDED]: PillVariantEnum.DANGER,
};

export const PAYMENT_STATUS_ICON: Record<PaymentStatusEnum, IconType> = {
  [PaymentStatusEnum.RECORDED]: FaCheckCircle,
  [PaymentStatusEnum.VOIDED]: FaBan,
};
