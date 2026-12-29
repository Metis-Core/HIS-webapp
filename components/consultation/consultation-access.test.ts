import { describe, expect, it } from 'vitest';
import { UserRoleEnum } from '@/enum';
import { canEditConsultation } from './consultation-access';

const consultation = { doctorId: 'doctor-1' };

describe('canEditConsultation', () => {
  it('lets the assigned doctor edit it, but not another doctor', () => {
    expect(canEditConsultation(UserRoleEnum.DOCTOR, 'doctor-1', consultation)).toBe(true);
    expect(canEditConsultation(UserRoleEnum.DOCTOR, 'doctor-2', consultation)).toBe(false);
  });

  it('lets administrators step in and keeps nurses read-only', () => {
    expect(canEditConsultation(UserRoleEnum.ADMIN, 'admin-1', consultation)).toBe(true);
    expect(canEditConsultation(UserRoleEnum.SUPER_ADMIN, 'admin-2', consultation)).toBe(true);
    expect(canEditConsultation(UserRoleEnum.NURSE, 'doctor-1', consultation)).toBe(false);
  });

  it('refuses when the role, user or consultation is missing', () => {
    expect(canEditConsultation(null, 'doctor-1', consultation)).toBe(false);
    expect(canEditConsultation(UserRoleEnum.DOCTOR, undefined, { doctorId: '' })).toBe(false);
    expect(canEditConsultation(UserRoleEnum.ADMIN, 'admin-1', null)).toBe(false);
  });
});
