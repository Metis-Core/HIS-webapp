import { UserRoleEnum } from '@/enum/user.enum';

const { SUPER_ADMIN, ADMIN, DOCTOR, NURSE, LAB_TECH, PHARMACIST, RECEPTIONIST, ACCOUNTANT } = UserRoleEnum;

export const EVERYONE: readonly UserRoleEnum[] = Object.values(UserRoleEnum);

export interface GuideEntry {
  slug: string;
  module: string;
  /** Where the module lives in the app. */
  href: string;
  /** Pages whose help button opens this guide, matched by prefix. */
  paths: readonly string[];
  /** Roles the guide is written for; administrators see every guide. */
  roles: readonly UserRoleEnum[];
}

/** Every module's guide, in the order the Learning centre lists them. */
export const GUIDE_CATALOGUE: readonly GuideEntry[] = [
  {
    slug: 'getting-started',
    module: 'Getting started',
    href: '/dashboard',
    paths: ['/dashboard', '/settings', '/learn'],
    roles: EVERYONE,
  },
  {
    slug: 'notifications',
    module: 'Notifications & messages',
    href: '/messages',
    paths: ['/notifications', '/messages'],
    roles: EVERYONE,
  },
  {
    slug: 'patients',
    module: 'Patients & check-in',
    href: '/patients',
    paths: ['/patients', '/appointments'],
    roles: [SUPER_ADMIN, ADMIN, DOCTOR, NURSE, RECEPTIONIST, PHARMACIST, ACCOUNTANT],
  },
  {
    slug: 'queue',
    module: 'Queue & visits',
    href: '/queue',
    paths: ['/queue'],
    roles: [ADMIN, DOCTOR, NURSE, RECEPTIONIST],
  },
  { slug: 'triage', module: 'Triage', href: '/triage', paths: ['/triage'], roles: [ADMIN, NURSE, DOCTOR] },
  {
    slug: 'consultations',
    module: 'Consultations',
    href: '/consultations',
    paths: ['/consultations'],
    roles: [ADMIN, DOCTOR, NURSE],
  },
  {
    slug: 'maternity',
    module: 'Mother & child',
    href: '/maternity',
    paths: ['/maternity'],
    roles: [ADMIN, DOCTOR, NURSE],
  },
  { slug: 'lab', module: 'Laboratory', href: '/lab', paths: ['/lab'], roles: [ADMIN, LAB_TECH, DOCTOR, NURSE] },
  {
    slug: 'orders',
    module: 'Imaging & procedures',
    href: '/orders',
    paths: ['/orders'],
    roles: [ADMIN, DOCTOR, NURSE, LAB_TECH],
  },
  {
    slug: 'pharmacy',
    module: 'Pharmacy',
    href: '/pharmacy',
    paths: ['/pharmacy'],
    roles: [ADMIN, PHARMACIST, DOCTOR, NURSE],
  },
  {
    slug: 'inventory',
    module: 'Inventory',
    href: '/inventory',
    paths: ['/inventory'],
    roles: [ADMIN, PHARMACIST, LAB_TECH],
  },
  {
    slug: 'billing',
    module: 'Billing & payments',
    href: '/billing',
    paths: ['/billing'],
    roles: [ADMIN, RECEPTIONIST, ACCOUNTANT],
  },
  {
    slug: 'services',
    module: 'Services & price list',
    href: '/services',
    paths: ['/services'],
    roles: [ADMIN, RECEPTIONIST, ACCOUNTANT],
  },
  {
    slug: 'management',
    module: 'Management reports',
    href: '/management',
    paths: ['/management'],
    roles: [ADMIN, ACCOUNTANT],
  },
  { slug: 'users', module: 'Users & availability', href: '/users', paths: ['/users'], roles: [ADMIN] },
];

/** The guide for a page, used by the help button in the top bar. */
export function guideForPath(pathname: string): GuideEntry | undefined {
  return GUIDE_CATALOGUE.find((guide) =>
    guide.paths.some((path) => pathname === path || pathname.startsWith(`${path}/`)),
  );
}

export const isGuideFor = (guide: Pick<GuideEntry, 'roles'>, role: UserRoleEnum | null | undefined) =>
  !role || role === SUPER_ADMIN || role === ADMIN || guide.roles.includes(role);
