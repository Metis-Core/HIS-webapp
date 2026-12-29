import { describe, expect, it } from 'vitest';
import { DepartmentEnum, UserRoleEnum } from '@/enum';
import { DepartmentEnum as QueueDepartmentEnum } from '@/enum/queue.enum';
import { canActOnStage, roleInGroup } from './role-groups';

describe('roleInGroup for actions the API restricts', () => {
  it('lets only pharmacists and administrators dispense', () => {
    expect(roleInGroup(UserRoleEnum.PHARMACIST, 'DISPENSERS')).toBe(true);
    expect(roleInGroup(UserRoleEnum.ADMIN, 'DISPENSERS')).toBe(true);
    expect(roleInGroup(UserRoleEnum.DOCTOR, 'DISPENSERS')).toBe(false);
    expect(roleInGroup(UserRoleEnum.NURSE, 'DISPENSERS')).toBe(false);
  });

  it('lets only doctors and administrators cancel a prescription', () => {
    expect(roleInGroup(UserRoleEnum.DOCTOR, 'PROVIDERS')).toBe(true);
    expect(roleInGroup(UserRoleEnum.PHARMACIST, 'PROVIDERS')).toBe(false);
  });

  it('keeps patient registration and edits to front desk and clinical staff', () => {
    expect(roleInGroup(UserRoleEnum.RECEPTIONIST, 'FRONT_DESK_CLINICAL')).toBe(true);
    expect(roleInGroup(UserRoleEnum.PHARMACIST, 'FRONT_DESK_CLINICAL')).toBe(false);
    expect(roleInGroup(UserRoleEnum.ACCOUNTANT, 'FRONT_DESK_CLINICAL')).toBe(false);
  });

  it('keeps removing a queue stage to reception and administrators', () => {
    expect(roleInGroup(UserRoleEnum.RECEPTIONIST, 'RECEPTION')).toBe(true);
    expect(roleInGroup(UserRoleEnum.NURSE, 'RECEPTION')).toBe(false);
    expect(roleInGroup(UserRoleEnum.DOCTOR, 'RECEPTION')).toBe(false);
  });
});

describe('canActOnStage', () => {
  it('limits each queue to its own department, with administrators everywhere', () => {
    expect(canActOnStage(UserRoleEnum.PHARMACIST, DepartmentEnum.MAIN_PHARMACY)).toBe(true);
    expect(canActOnStage(UserRoleEnum.NURSE, DepartmentEnum.MAIN_PHARMACY)).toBe(false);
    expect(canActOnStage(UserRoleEnum.RECEPTIONIST, DepartmentEnum.TRIAGE)).toBe(false);
    expect(canActOnStage(UserRoleEnum.NURSE, DepartmentEnum.OUTPATIENT_CLINIC)).toBe(true);
    expect(canActOnStage(UserRoleEnum.LAB_TECH, DepartmentEnum.RADIOLOGY)).toBe(true);
    expect(canActOnStage(UserRoleEnum.ADMIN, DepartmentEnum.MAIN_LABORATORY)).toBe(true);
    expect(canActOnStage(UserRoleEnum.DOCTOR, DepartmentEnum.ADMINISTRATION)).toBe(false);
  });

  it('accepts queue entry departments and refuses a missing role', () => {
    expect(canActOnStage(UserRoleEnum.ACCOUNTANT, QueueDepartmentEnum.FINANCE)).toBe(true);
    expect(canActOnStage(null, DepartmentEnum.TRIAGE)).toBe(false);
  });
});
