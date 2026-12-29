import { UserRoleEnum } from '@/enum/user.enum';

const { SUPER_ADMIN, ADMIN, DOCTOR, NURSE, LAB_TECH, PHARMACIST, RECEPTIONIST, ACCOUNTANT } = UserRoleEnum;

/** The order each role should learn the system in; the welcome tour and Learning centre follow it. */
export const ROLE_PATHS: Record<UserRoleEnum, readonly string[]> = {
  [RECEPTIONIST]: ['getting-started', 'notifications', 'patients', 'queue', 'billing', 'services'],
  [NURSE]: ['getting-started', 'notifications', 'patients', 'triage', 'queue', 'consultations', 'maternity', 'lab'],
  [DOCTOR]: ['getting-started', 'notifications', 'consultations', 'patients', 'lab', 'orders', 'pharmacy', 'maternity'],
  [LAB_TECH]: ['getting-started', 'notifications', 'lab', 'orders', 'inventory'],
  [PHARMACIST]: ['getting-started', 'notifications', 'pharmacy', 'inventory', 'patients'],
  [ACCOUNTANT]: ['getting-started', 'notifications', 'billing', 'services', 'management', 'patients'],
  [ADMIN]: ['getting-started', 'notifications', 'users', 'services', 'billing', 'management', 'patients', 'queue'],
  [SUPER_ADMIN]: [
    'getting-started',
    'notifications',
    'users',
    'services',
    'billing',
    'management',
    'patients',
    'queue',
  ],
};

export const ROLE_TITLE: Record<UserRoleEnum, string> = {
  [SUPER_ADMIN]: 'Super administrator',
  [ADMIN]: 'Administrator',
  [DOCTOR]: 'Doctor',
  [NURSE]: 'Nurse',
  [LAB_TECH]: 'Lab technician',
  [PHARMACIST]: 'Pharmacist',
  [RECEPTIONIST]: 'Receptionist',
  [ACCOUNTANT]: 'Accountant',
};

/** "a nurse", "an administrator": the role as it reads after "as". */
export const asRole = (role: UserRoleEnum) => {
  const title = ROLE_TITLE[role].toLowerCase();
  return `${/^[aeiou]/.test(title) ? 'an' : 'a'} ${title}`;
};
