import { ServiceEndpointEnum, type PriceListKindEnum } from '@/enum';
import type { IPriceListFilters, IPriceListItem, IUpdatePricingDto } from '@/interfaces';
import { api } from './axios';
import { buildQuery } from './crud.service';
import { unwrapData } from './envelope';

export const priceListService = {
  listUrl: (filters: IPriceListFilters = {}) => `${ServiceEndpointEnum.PRICE_LIST}${buildQuery(filters)}`,

  updatePricing: async (kind: PriceListKindEnum, id: string, dto: IUpdatePricingDto) =>
    unwrapData<IPriceListItem>((await api.patch(`${ServiceEndpointEnum.PRICE_LIST}/${kind}/${id}`, dto)).data),
};
