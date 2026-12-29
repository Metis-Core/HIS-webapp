import { DepartmentEnum, UserRoleEnum } from '@/enum';

export const RoleGroups = {
  ADMINS: [UserRoleEnum.SUPER_ADMIN, UserRoleEnum.ADMIN] as const,

  PROVIDERS: [UserRoleEnum.SUPER_ADMIN, UserRoleEnum.ADMIN, UserRoleEnum.DOCTOR] as const,

  CLINICAL_STAFF: [UserRoleEnum.SUPER_ADMIN, UserRoleEnum.ADMIN, UserRoleEnum.DOCTOR, UserRoleEnum.NURSE] as const,

  FRONT_DESK_CLINICAL: [
    UserRoleEnum.SUPER_ADMIN,
    UserRoleEnum.ADMIN,
    UserRoleEnum.DOCTOR,
    UserRoleEnum.NURSE,
    UserRoleEnum.RECEPTIONIST,
  ] as const,

  FLOOR_STAFF: [
    UserRoleEnum.SUPER_ADMIN,
    UserRoleEnum.ADMIN,
    UserRoleEnum.DOCTOR,
    UserRoleEnum.NURSE,
    UserRoleEnum.RECEPTIONIST,
    UserRoleEnum.LAB_TECH,
    UserRoleEnum.PHARMACIST,
    UserRoleEnum.ACCOUNTANT,
  ] as const,

  RECEPTION: [UserRoleEnum.SUPER_ADMIN, UserRoleEnum.ADMIN, UserRoleEnum.RECEPTIONIST] as const,

  CHECK_IN_STAFF: [
    UserRoleEnum.SUPER_ADMIN,
    UserRoleEnum.ADMIN,
    UserRoleEnum.RECEPTIONIST,
    UserRoleEnum.NURSE,
  ] as const,

  PRIORITY_MANAGERS: [UserRoleEnum.SUPER_ADMIN, UserRoleEnum.ADMIN, UserRoleEnum.NURSE, UserRoleEnum.DOCTOR] as const,

  NURSING_ADMIN: [UserRoleEnum.SUPER_ADMIN, UserRoleEnum.ADMIN, UserRoleEnum.NURSE] as const,

  PROCEDURE_ORDERERS: [
    UserRoleEnum.SUPER_ADMIN,
    UserRoleEnum.ADMIN,
    UserRoleEnum.DOCTOR,
    UserRoleEnum.NURSE,
    UserRoleEnum.RECEPTIONIST,
  ] as const,

  // Not a named API group: the roles the API allows on POST /pharmacy/prescriptions/:id/dispense.
  DISPENSERS: [UserRoleEnum.SUPER_ADMIN, UserRoleEnum.ADMIN, UserRoleEnum.PHARMACIST] as const,

  FINANCE_MANAGERS: [UserRoleEnum.SUPER_ADMIN, UserRoleEnum.ADMIN, UserRoleEnum.ACCOUNTANT] as const,

  BILLING: [UserRoleEnum.SUPER_ADMIN, UserRoleEnum.ADMIN, UserRoleEnum.ACCOUNTANT, UserRoleEnum.RECEPTIONIST] as const,
} as const;

export type RoleGroupName = keyof typeof RoleGroups;

export const roleInGroup = (role: UserRoleEnum | undefined | null, group: RoleGroupName) => {
  if (!role) return false;
  return (RoleGroups[group] as readonly UserRoleEnum[]).includes(role);
};

export const roleInAny = (role: UserRoleEnum | undefined | null, roles: readonly UserRoleEnum[]) => {
  if (!role) return false;
  return roles.includes(role);
};

const CLINICAL = [UserRoleEnum.DOCTOR, UserRoleEnum.NURSE] as const;

// Mirrors the API's department access policy; administrators may act on every queue.
const STAGE_ROLES: Record<DepartmentEnum, readonly UserRoleEnum[]> = {
  [DepartmentEnum.RECEPTION]: [UserRoleEnum.RECEPTIONIST],
  [DepartmentEnum.TRIAGE]: CLINICAL,
  [DepartmentEnum.OUTPATIENT_CLINIC]: CLINICAL,
  [DepartmentEnum.INPATIENT_WARD]: CLINICAL,
  [DepartmentEnum.DENTAL]: CLINICAL,
  [DepartmentEnum.ANTENATAL]: CLINICAL,
  [DepartmentEnum.MAIN_LABORATORY]: [UserRoleEnum.LAB_TECH],
  [DepartmentEnum.RADIOLOGY]: [...CLINICAL, UserRoleEnum.LAB_TECH],
  [DepartmentEnum.MAIN_PHARMACY]: [UserRoleEnum.PHARMACIST],
  [DepartmentEnum.FINANCE]: [UserRoleEnum.ACCOUNTANT, UserRoleEnum.RECEPTIONIST],
  [DepartmentEnum.ADMINISTRATION]: [],
};

/** Whether the role may call, start, complete or skip a patient in this department's queue. */
export const canActOnStage = (role: UserRoleEnum | undefined | null, department: `${DepartmentEnum}`) => {
  if (!role) return false;
  return roleInGroup(role, 'ADMINS') || (STAGE_ROLES[department as DepartmentEnum] ?? []).includes(role);
};
