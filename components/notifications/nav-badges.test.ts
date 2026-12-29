import { describe, expect, it } from 'vitest';
import { UserRoleEnum } from '@/enum/user.enum';
import { navBadges } from './nav-badges';

const DOCTOR_NAV = [
  'dashboard',
  'patients',
  'queue',
  'consultations',
  'maternity',
  'lab',
  'orders',
  'pharmacy',
  'messages',
];
const NURSE_NAV = DOCTOR_NAV;
const RECEPTION_NAV = ['dashboard', 'patients', 'queue', 'billing', 'services', 'messages'];
const LAB_NAV = ['dashboard', 'lab', 'orders', 'inventory', 'messages'];
const ADMIN_NAV = ['dashboard', 'management', 'patients', 'consultations', 'lab', 'pharmacy', 'billing', 'inventory'];

describe('navBadges', () => {
  it('puts queue notifications on the Queue item, or where a role without one works its waiting list', () => {
    const byModule = { queue: 3 };

    expect(navBadges(byModule, UserRoleEnum.DOCTOR, DOCTOR_NAV)).toEqual({ queue: 3 });
    expect(navBadges(byModule, UserRoleEnum.NURSE, NURSE_NAV)).toEqual({ queue: 3 });
    expect(navBadges(byModule, UserRoleEnum.RECEPTIONIST, RECEPTION_NAV)).toEqual({ queue: 3 });
    expect(navBadges(byModule, UserRoleEnum.ADMIN, ADMIN_NAV)).toEqual({ dashboard: 3 });
    expect(navBadges(byModule, UserRoleEnum.LAB_TECH, LAB_NAV)).toEqual({ lab: 3 });
  });

  it('adds up modules that land on the same item and matches the rest by path', () => {
    const byModule = { queue: 2, patients: 1, triage: 1, lab: 4, pharmacy: 1 };

    expect(navBadges(byModule, UserRoleEnum.NURSE, NURSE_NAV)).toEqual({ queue: 2, patients: 2, lab: 4, pharmacy: 1 });
  });

  it("leaves modules the role's sidebar has no item for, and general ones, to the bell", () => {
    const byModule = { patients: 2, inventory: 1, general: 5, lab: 1 };

    expect(navBadges(byModule, UserRoleEnum.LAB_TECH, LAB_NAV)).toEqual({ inventory: 1, lab: 1 });
    expect(navBadges(byModule, UserRoleEnum.DOCTOR, DOCTOR_NAV)).toEqual({ patients: 2, lab: 1 });
  });
});
