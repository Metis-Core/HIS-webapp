import type { PriceListKindEnum } from '@/enum';
import type { IPageQuery } from './base.interface';

/** One billable item from the general services, lab, imaging or procedure catalogues. */
export interface IPriceListItem {
  id: string;
  kind: PriceListKindEnum;
  name: string;
  code: string | null;
  abbreviation: string | null;
  category: string | null;
  price: number;
  /** Lowest price billing may discount to; null means the price is fixed. */
  minPrice: number | null;
  isActive: boolean;
}

export interface IPriceListFilters extends IPageQuery {
  search?: string;
  kind?: PriceListKindEnum;
  category?: string;
  isActive?: boolean;
}

export interface IUpdatePricingDto {
  price?: number;
  minPrice?: number | null;
}
