'use client';

import { LabEndpointEnum, OrderEndpointEnum, ServiceEndpointEnum } from '@/enum';
import { priceListService } from '@/helpers/price-list.service';
import type { IPriceListFilters, IPriceListItem, IUpdatePricingDto } from '@/interfaces';
import { keyStartsWith, usePagedList } from './use-crud-list';

const isPricedKey = keyStartsWith(
  ServiceEndpointEnum.PRICE_LIST,
  ServiceEndpointEnum.BASE,
  LabEndpointEnum.TESTS,
  OrderEndpointEnum.TESTS,
);

export function usePriceList(filters: IPriceListFilters = {}) {
  const list = usePagedList<IPriceListItem>(priceListService.listUrl(filters), filters.limit, isPricedKey);
  return {
    items: list.items,
    pagination: list.pagination,
    isLoading: list.isLoading,
    error: list.error,
    updatePricing: (item: IPriceListItem, dto: IUpdatePricingDto) =>
      list.thenInvalidate(priceListService.updatePricing(item.kind, item.id, dto)),
    /** Waits for a catalogue write, then refreshes the price list and the catalogue caches. */
    refreshAfter: list.thenInvalidate,
  };
}
