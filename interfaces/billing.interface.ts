import type { IBaseEntity } from './base.interface';
import type { ChargeSourceEnum, ChargeStatusEnum } from '@/enum/billing.enum';

export interface IVisitCharge extends IBaseEntity {
  visitId: string;
  source: ChargeSourceEnum;
  referenceId: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
  /** Catalogue price when billed; differs from unitPrice once billing re-prices the line. */
  listUnitPrice: number;
  /** Catalogue minimum when billed; null locks the line at its list price. */
  minUnitPrice: number | null;
  amount: number;
  status: ChargeStatusEnum;
  addedById: string | null;
  priceAdjustmentReason: string | null;
  priceAdjustedAt: string | null;
  priceAdjustedBy?: { id: string; username: string } | null;
}

export interface IAdjustChargePriceDto {
  unitPrice: number;
  reason: string;
}

export interface IVisitBill {
  items: IVisitCharge[];
  total: number;
  outstanding: number;
}

export interface ICreateVisitChargeDto {
  visitId: string;
  serviceId?: string;
  description?: string;
  unitPrice?: number;
  quantity?: number;
}
