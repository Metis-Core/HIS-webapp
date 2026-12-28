'use client';

import useSWR, { useSWRConfig } from 'swr';
import { pageInfo } from '@/helpers/pagination';
import type { IPagination } from '@/interfaces';

/** SWR key matcher for refreshing every cached URL under one or more API paths. */
export const keyStartsWith =
  (...prefixes: string[]) =>
  (key: unknown) =>
    typeof key === 'string' && prefixes.some((prefix) => key.startsWith(prefix));

/** One page of a list (null url = don't fetch) and helpers that refresh the affected caches after a write. */
export function usePagedList<T>(url: string | null, limit: number | undefined, invalidates: (key: unknown) => boolean) {
  const { mutate } = useSWRConfig();
  const { data, error, isLoading, isValidating } = useSWR<IPagination<T>>(url, { keepPreviousData: true });
  const pagination = pageInfo(data, limit);

  const invalidate = () => mutate(invalidates);
  const thenInvalidate = async <R>(work: Promise<R>): Promise<R> => {
    const result = await work;
    await invalidate();
    return result;
  };

  return {
    items: data?.items ?? [],
    total: pagination.total,
    pagination,
    isLoading,
    isValidating,
    error,
    invalidate,
    thenInvalidate,
  };
}

interface CrudListSource<T, TCreate, TUpdate, TFilters> {
  buildListUrl(filters?: TFilters): string;
  create(dto: TCreate): Promise<T>;
  update(id: string, dto: TUpdate): Promise<T>;
  remove(id: string): Promise<void>;
}

/** usePagedList for a standard CRUD endpoint, adding create/update/remove. */
export function useCrudList<T, TCreate, TUpdate, TFilters extends { limit?: number }>(
  source: CrudListSource<T, TCreate, TUpdate, TFilters>,
  filters: TFilters,
  { invalidates, enabled = true }: { invalidates: (key: unknown) => boolean; enabled?: boolean },
) {
  const list = usePagedList<T>(enabled ? source.buildListUrl(filters) : null, filters.limit, invalidates);
  return {
    ...list,
    create: (dto: TCreate) => list.thenInvalidate(source.create(dto)),
    update: (id: string, dto: TUpdate) => list.thenInvalidate(source.update(id, dto)),
    remove: (id: string) => list.thenInvalidate(source.remove(id)),
  };
}
