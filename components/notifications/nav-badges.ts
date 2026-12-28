import { UserRoleEnum } from '@/enum/user.enum';

/**
 * Where each role works its waiting list, for notifications that link to the queue board:
 * doctors in Consultations > Waiting, nurses and reception in Patients > Triage & check-in,
 * admins in Dashboard > Queue, the lab and pharmacy on their own Waiting tabs, accounts in Billing.
 */
const QUEUE_HOME: Record<UserRoleEnum, string> = {
  [UserRoleEnum.SUPER_ADMIN]: 'dashboard',
  [UserRoleEnum.ADMIN]: 'dashboard',
  [UserRoleEnum.DOCTOR]: 'consultations',
  [UserRoleEnum.NURSE]: 'patients',
  [UserRoleEnum.RECEPTIONIST]: 'patients',
  [UserRoleEnum.LAB_TECH]: 'lab',
  [UserRoleEnum.PHARMACIST]: 'pharmacy',
  [UserRoleEnum.ACCOUNTANT]: 'billing',
};

// Triage lives under Patients; every other module is the nav item with the same path.
const MODULE_HOME: Record<string, string> = { triage: 'patients' };

/**
 * Unread counts per sidebar item from the summary's per-module counts (module = first path segment of the
 * notification link). Modules with no matching item in this role's sidebar stay on the bell only.
 */
export function navBadges(
  byModule: Record<string, number>,
  role: UserRoleEnum | null | undefined,
  navKeys: readonly string[],
): Record<string, number> {
  const badges: Record<string, number> = {};
  for (const [module, count] of Object.entries(byModule)) {
    const key = module === 'queue' ? QUEUE_HOME[role ?? UserRoleEnum.ADMIN] : (MODULE_HOME[module] ?? module);
    if (count > 0 && navKeys.includes(key)) badges[key] = (badges[key] ?? 0) + count;
  }
  return badges;
}
