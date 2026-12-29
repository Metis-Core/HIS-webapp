import { UserRoleEnum } from '@/enum';
import { roleInGroup } from '@/helpers/role-groups';

/**
 * Mirrors the API (M-11): only the consultation's own doctor or an administrator may change it,
 * sign or cancel it, or order labs and prescriptions from it. Everyone else gets a read-only view.
 */
export function canEditConsultation(
  role: UserRoleEnum | null | undefined,
  userId: string | null | undefined,
  consultation: { doctorId: string } | null | undefined,
): boolean {
  if (!role || !consultation) return false;
  if (roleInGroup(role, 'ADMINS')) return true;
  return role === UserRoleEnum.DOCTOR && Boolean(userId) && consultation.doctorId === userId;
}
