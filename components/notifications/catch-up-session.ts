const KEY_PREFIX = 'metis.catchUp.';

type FlagStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;

/** True the first time it is asked for this user since they signed in, so the catch-up opens by itself once. */
export function claimCatchUp(userId: string, store: FlagStore = window.sessionStorage): boolean {
  const key = `${KEY_PREFIX}${userId}`;
  if (store.getItem(key)) return false;
  store.setItem(key, '1');
  return true;
}

/** On logout, so the next sign-in in this tab opens the catch-up again. */
export function forgetCatchUp(store: FlagStore = window.sessionStorage): void {
  const keys = Array.from({ length: store.length }, (_, index) => store.key(index));
  keys.filter((key): key is string => Boolean(key?.startsWith(KEY_PREFIX))).forEach((key) => store.removeItem(key));
}
