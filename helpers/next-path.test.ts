import { describe, expect, it } from 'vitest';
import { UserRoleEnum, UserStatusEnum } from '@/enum/user.enum';
import { mustChoosePassword, safeNextPath, signInDestination, withNext } from './next-path';

const nurse = { role: UserRoleEnum.NURSE, status: UserStatusEnum.ACTIVE };
const admin = { role: UserRoleEnum.ADMIN, status: UserStatusEnum.ACTIVE };

describe('safeNextPath', () => {
  it('keeps a page on this site with its query and hash', () => {
    expect(safeNextPath('/patients')).toBe('/patients');
    expect(safeNextPath('/users?user=42#reset')).toBe('/users?user=42#reset');
    expect(safeNextPath('/learn/../lab')).toBe('/lab');
  });

  it('refuses other sites, including disguised ones', () => {
    expect(safeNextPath('https://evil.example/patients')).toBeNull();
    expect(safeNextPath('//evil.example')).toBeNull();
    expect(safeNextPath('/\\evil.example')).toBeNull();
    expect(safeNextPath('/\t/evil.example')).toBeNull();
    expect(safeNextPath('javascript:alert(1)')).toBeNull();
    expect(safeNextPath('patients')).toBeNull();
  });

  it('refuses the sign-in pages and the role chooser', () => {
    expect(safeNextPath('/auth')).toBeNull();
    expect(safeNextPath('/auth?next=/lab')).toBeNull();
    expect(safeNextPath('/auth/new-password')).toBeNull();
    expect(safeNextPath('/AUTH')).toBeNull();
    expect(safeNextPath('/%61uth')).toBeNull();
    expect(safeNextPath('/lab/../auth')).toBeNull();
    expect(safeNextPath('/')).toBeNull();
    expect(safeNextPath('/?next=/lab')).toBeNull();
  });

  it('keeps pages that only start with the same letters as auth', () => {
    expect(safeNextPath('/authorisations')).toBe('/authorisations');
  });

  it('ignores missing values', () => {
    expect(safeNextPath(null)).toBeNull();
    expect(safeNextPath(undefined)).toBeNull();
    expect(safeNextPath('')).toBeNull();
  });
});

describe('withNext', () => {
  it('adds a safe page as the next parameter', () => {
    expect(withNext('/', '/users?user=42')).toBe('/?next=%2Fusers%3Fuser%3D42');
  });

  it('drops an unsafe page', () => {
    expect(withNext('/', '//evil.example')).toBe('/');
  });
});

describe('mustChoosePassword', () => {
  it('is true for a temporary password, however the API reports it', () => {
    expect(mustChoosePassword({ ...nurse, status: UserStatusEnum.PENDING_RESET })).toBe(true);
    expect(mustChoosePassword({ ...nurse, mustResetPassword: true })).toBe(true);
    expect(mustChoosePassword(nurse)).toBe(false);
    expect(mustChoosePassword(null)).toBe(false);
  });
});

describe('signInDestination', () => {
  it('sends someone with a temporary password to choose their own first', () => {
    const user = { ...admin, mustResetPassword: true };
    expect(signInDestination(user, '/lab', false)).toBe('/auth/new-password?next=%2Flab');
  });

  it('takes staff straight to the page they asked for', () => {
    expect(signInDestination(nurse, '/lab', false)).toBe('/lab');
  });

  it('does not send staff to a page their role cannot open', () => {
    expect(signInDestination(nurse, '/users?user=42', false)).toBe('/');
  });

  it('takes an administrator through the role chooser, keeping the page', () => {
    expect(signInDestination(admin, '/users?user=42', false)).toBe('/?next=%2Fusers%3Fuser%3D42');
    expect(signInDestination(admin, '/users?user=42', true)).toBe('/users?user=42');
  });

  it('falls back to the role chooser', () => {
    expect(signInDestination(nurse, null, false)).toBe('/');
    expect(signInDestination(nurse, 'https://evil.example', false)).toBe('/');
    expect(signInDestination(admin, null, false)).toBe('/');
  });
});
