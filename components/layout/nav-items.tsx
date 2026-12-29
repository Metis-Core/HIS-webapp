import {
  FaBaby,
  FaChartLine,
  FaCommentDots,
  FaFileInvoiceDollar,
  FaGraduationCap,
  FaHandHoldingMedical,
  FaMicroscope,
  FaNotesMedical,
  FaPills,
  FaTachometerAlt,
  FaTasks,
  FaUserInjured,
  FaUserShield,
  FaWarehouse,
  FaXRay,
} from 'react-icons/fa';
import { UserRoleEnum } from '@/enum/user.enum';

export interface NavItem {
  key: string;
  label: string;
  href: string;
  icon: React.ReactNode;
}

const ICON = 'h-5 w-5';

/** Every sidebar item; the header takes its page titles from these labels too. */
const NAV: Record<string, NavItem> = {
  dashboard: {
    key: 'dashboard',
    label: 'Dashboard',
    href: '/dashboard',
    icon: <FaTachometerAlt aria-hidden className={ICON} />,
  },
  patients: {
    key: 'patients',
    label: 'Patients',
    href: '/patients',
    icon: <FaUserInjured aria-hidden className={ICON} />,
  },
  queue: { key: 'queue', label: 'Queue', href: '/queue', icon: <FaTasks aria-hidden className={ICON} /> },
  consultations: {
    key: 'consultations',
    label: 'Consultations',
    href: '/consultations',
    icon: <FaNotesMedical aria-hidden className={ICON} />,
  },
  maternity: {
    key: 'maternity',
    label: 'Mother & child',
    href: '/maternity',
    icon: <FaBaby aria-hidden className={ICON} />,
  },
  lab: { key: 'lab', label: 'Lab', href: '/lab', icon: <FaMicroscope aria-hidden className={ICON} /> },
  pharmacy: {
    key: 'pharmacy',
    label: 'Pharmacy',
    href: '/pharmacy',
    icon: <FaPills aria-hidden className={ICON} />,
  },
  inventory: {
    key: 'inventory',
    label: 'Inventory',
    href: '/inventory',
    icon: <FaWarehouse aria-hidden className={ICON} />,
  },
  management: {
    key: 'management',
    label: 'Management',
    href: '/management',
    icon: <FaChartLine aria-hidden className={ICON} />,
  },
  billing: {
    key: 'billing',
    label: 'Billing',
    href: '/billing',
    icon: <FaFileInvoiceDollar aria-hidden className={ICON} />,
  },
  orders: {
    key: 'orders',
    label: 'Imaging & procedures',
    href: '/orders',
    icon: <FaXRay aria-hidden className={ICON} />,
  },
  services: {
    key: 'services',
    label: 'Services',
    href: '/services',
    icon: <FaHandHoldingMedical aria-hidden className={ICON} />,
  },
  messages: {
    key: 'messages',
    label: 'Messages',
    href: '/messages',
    icon: <FaCommentDots aria-hidden className={ICON} />,
  },
  users: { key: 'users', label: 'Users', href: '/users', icon: <FaUserShield aria-hidden className={ICON} /> },
  learn: {
    key: 'learn',
    label: 'Learning centre',
    href: '/learn',
    icon: <FaGraduationCap aria-hidden className={ICON} />,
  },
};

const ALL_NAV: NavItem[] = [
  NAV.dashboard,
  NAV.management,
  NAV.patients,
  NAV.consultations,
  NAV.maternity,
  NAV.lab,
  NAV.orders,
  NAV.pharmacy,
  NAV.billing,
  NAV.inventory,
  NAV.services,
  NAV.messages,
  NAV.users,
  NAV.learn,
];

// Triage lives under Patients (R4) and admins have the queue board under their Dashboard tab; old routes stay for deep links.
const navigations: Record<UserRoleEnum, NavItem[]> = {
  [UserRoleEnum.SUPER_ADMIN]: ALL_NAV,
  [UserRoleEnum.ADMIN]: ALL_NAV,
  [UserRoleEnum.DOCTOR]: [
    NAV.dashboard,
    NAV.patients,
    NAV.queue,
    NAV.consultations,
    NAV.maternity,
    NAV.lab,
    NAV.orders,
    NAV.pharmacy,
    NAV.messages,
    NAV.learn,
  ],
  [UserRoleEnum.NURSE]: [
    NAV.dashboard,
    NAV.patients,
    NAV.queue,
    NAV.consultations,
    NAV.maternity,
    NAV.lab,
    NAV.orders,
    NAV.pharmacy,
    NAV.messages,
    NAV.learn,
  ],
  // L3: the lab reaches patients through its queue, orders and search; no general patient list.
  [UserRoleEnum.LAB_TECH]: [NAV.dashboard, NAV.lab, NAV.orders, NAV.inventory, NAV.messages, NAV.learn],
  [UserRoleEnum.PHARMACIST]: [NAV.dashboard, NAV.patients, NAV.pharmacy, NAV.inventory, NAV.messages, NAV.learn],
  [UserRoleEnum.RECEPTIONIST]: [
    NAV.dashboard,
    NAV.patients,
    NAV.queue,
    NAV.billing,
    NAV.services,
    NAV.messages,
    NAV.learn,
  ],
  [UserRoleEnum.ACCOUNTANT]: [
    NAV.dashboard,
    NAV.management,
    NAV.patients,
    NAV.billing,
    NAV.services,
    NAV.messages,
    NAV.learn,
  ],
};

export const navForRole = (role: UserRoleEnum | null | undefined): NavItem[] => (role && navigations[role]) || ALL_NAV;

// Pages reached from the header, the bell or a redirect rather than the sidebar.
const OTHER_TITLES: Record<string, string> = {
  settings: 'Settings',
  notifications: 'Notifications',
  triage: 'Triage',
};

/** The header title for a route: the sidebar label of its first path segment. */
export function pageTitle(pathname: string): string {
  const segment = pathname.split('/').filter(Boolean)[0];
  if (!segment) return NAV.dashboard.label;
  const item = Object.values(NAV).find((nav) => nav.href === `/${segment}`);
  return item?.label ?? OTHER_TITLES[segment] ?? segment.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}
