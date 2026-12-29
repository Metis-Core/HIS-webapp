import type { IInventoryStore } from '@/interfaces';

/**
 * The store a stock movement starts on: the preferred one (the row's store, or the store filter) if it is
 * active, else the only active store. With several stores and no preference the user must pick.
 */
export function defaultMovementStore(
  stores: readonly Pick<IInventoryStore, 'id'>[],
  preferredId: string | null | undefined,
): string {
  if (preferredId && stores.some((store) => store.id === preferredId)) return preferredId;
  return stores.length === 1 ? stores[0].id : '';
}
