import { UserStatusEnum, type UserRoleEnum } from '@/enum/user.enum';
import type { IUser } from '@/interfaces';
import { roleInGroup } from './role-groups';
import { canOpenRoute } from './route-access';

export const NEXT_PARAM = 'next';
export const NEW_PASSWORD_PATH = '/auth/new-password';
export const ROLE_CHOOSER_PATH = '/';

const SAME_SITE = 'http://same-site.invalid';
const UNSAFE_CHARACTERS = /[\\\u0000-\u001f\u007f]/;

type SignedInUser = Pick<IUser, 'role' | 'status' | 'mustResetPassword'>;

/** True while the account still has a password an administrator set or reset. */
export const mustChoosePassword = (user: SignedInUser | null | undefined) =>
  Boolean(user && (user.mustResetPassword || user.status === UserStatusEnum.PENDING_RESET));

/**
 * The page to return to after signing in, or null. Only a path on this site that starts with a single "/" is kept,
 * never the sign-in pages themselves or the role chooser.
 */
export function safeNextPath(raw: string | null | undefined): string | null {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || UNSAFE_CHARACTERS.test(raw)) return null;
  try {
    const url = new URL(raw, SAME_SITE);
    if (url.origin !== SAME_SITE) return null;
    const path = decodeURIComponent(url.pathname).toLowerCase();
    if (path === ROLE_CHOOSER_PATH || path === '/auth' || path.startsWith('/auth/')) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}

/** Whether this role may open the (already safe) page, so nobody is sent to a page that only says "no access". */
export const canOpenNext = (role: UserRoleEnum, next: string) => canOpenRoute(role, next.split(/[?#]/)[0]);

/** `path?next=…`, or just `path` when there is nowhere to return to. */
export function withNext(path: string, next: string | null | undefined): string {
  const safe = safeNextPath(next);
  return safe ? `${path}?${NEXT_PARAM}=${encodeURIComponent(safe)}` : path;
}

/**
 * Where someone goes once they are signed in: a temporary password is replaced first, then an administrator
 * who has not picked a role yet goes through the role chooser, then everyone goes to the page they asked for.
 */
export function signInDestination(user: SignedInUser, next: string | null | undefined, rolePicked: boolean): string {
  if (mustChoosePassword(user)) return withNext(NEW_PASSWORD_PATH, next);
  if (roleInGroup(user.role, 'ADMINS') && !rolePicked) return withNext(ROLE_CHOOSER_PATH, next);
  const safe = safeNextPath(next);
  return safe && canOpenNext(user.role, safe) ? safe : ROLE_CHOOSER_PATH;
}
