'use client';

import useSWR, { useSWRConfig } from 'swr';
import { useCrudList } from './use-crud-list';
import { InventoryEndpointEnum } from '@/enum';
import { inventoryItemsService, inventoryStockService, inventoryStoresService } from '@/helpers/inventory.service';
import type {
  ICreateInventoryTransactionDto,
  IInventoryItem,
  IInventoryItemFilters,
  IInventoryStock,
  IInventoryStockFilters,
  IInventoryStore,
  IInventoryTransaction,
  IInventoryTransactionFilters,
  IPageQuery,
  IPagination,
} from '@/interfaces';
import { pageInfo } from '@/helpers/pagination';

const isInventoryKey = (key: unknown) => typeof key === 'string' && key.startsWith('/inventory');

export function useInventoryItems(filters: IInventoryItemFilters = {}) {
  const list = useCrudList(inventoryItemsService, filters, { invalidates: isInventoryKey });
  return {
    items: list.items,
    total: list.total,
    pagination: list.pagination,
    isLoading: list.isLoading,
    error: list.error,
    createItem: list.create,
    updateItem: list.update,
    removeItem: list.remove,
  };
}

export function useInventoryItem(id: string | null | undefined) {
  const key = id ? `${InventoryEndpointEnum.ITEMS}/${id}` : null;
  const { data, error, isLoading, mutate } = useSWR<IInventoryItem>(key);
  return { item: data, isLoading, error, mutate };
}

export function useInventoryStores(query: IPageQuery = {}) {
  const list = useCrudList(inventoryStoresService, query, { invalidates: isInventoryKey });
  return {
    stores: list.items,
    pagination: list.pagination,
    isLoading: list.isLoading,
    error: list.error,
    createStore: list.create,
    updateStore: list.update,
    removeStore: list.remove,
  };
}

export function useActiveInventoryStores() {
  const { data, error, isLoading, mutate } = useSWR<IInventoryStore[]>(InventoryEndpointEnum.STORES_ACTIVE);
  return { stores: data ?? [], isLoading, error, mutate };
}

/** Paged stock rows. Pass `enabled: false` to wait (e.g. until the rows on screen are known). */
export function useInventoryStock(
  filters: IInventoryStockFilters = {},
  { enabled = true }: { enabled?: boolean } = {},
) {
  const url = enabled ? inventoryStockService.buildStockUrl(filters) : null;
  const { data, error, isLoading, mutate } = useSWR<IPagination<IInventoryStock>>(url, { keepPreviousData: true });
  return { stock: data?.items ?? [], pagination: pageInfo(data, filters.limit), isLoading, error, mutate };
}

export function useLowStock(query: IPageQuery = {}) {
  const url = inventoryStockService.buildLowStockUrl(query);
  const { data, error, isLoading, mutate } = useSWR<IPagination<IInventoryStock>>(url, { keepPreviousData: true });
  return { lowStock: data?.items ?? [], pagination: pageInfo(data, query.limit), isLoading, error, mutate };
}

export function useInventoryTransactions(filters: IInventoryTransactionFilters = {}) {
  const { mutate } = useSWRConfig();
  const url = inventoryStockService.buildTransactionsUrl(filters);

  const { data, error, isLoading } = useSWR<IPagination<IInventoryTransaction>>(url, { keepPreviousData: true });

  const recordTransaction = async (dto: ICreateInventoryTransactionDto) => {
    const txn = await inventoryStockService.recordTransaction(dto);
    await mutate(isInventoryKey);
    return txn;
  };

  return {
    transactions: data?.items ?? [],
    total: data?.total ?? 0,
    pagination: pageInfo(data, filters.limit),
    isLoading,
    error,
    recordTransaction,
  };
}
