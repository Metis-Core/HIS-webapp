import type { IconType } from 'react-icons';
import { FaCheckCircle, FaClock, FaPlaneDeparture, FaUmbrellaBeach } from 'react-icons/fa';
import { AvailabilityStatusEnum, PillVariantEnum } from '@/enum';
import { formatDateTime } from '@/helpers/format';

export const AVAILABILITY_LABEL: Record<AvailabilityStatusEnum, string> = {
  [AvailabilityStatusEnum.AVAILABLE]: 'Available',
  [AvailabilityStatusEnum.BUSY]: 'Busy',
  [AvailabilityStatusEnum.ON_LEAVE]: 'On leave',
  [AvailabilityStatusEnum.OUT_OF_OFFICE]: 'Out of office',
};

export const AVAILABILITY_VARIANT: Record<AvailabilityStatusEnum, PillVariantEnum> = {
  [AvailabilityStatusEnum.AVAILABLE]: PillVariantEnum.SUCCESS,
  [AvailabilityStatusEnum.BUSY]: PillVariantEnum.WARNING,
  [AvailabilityStatusEnum.ON_LEAVE]: PillVariantEnum.INFO,
  [AvailabilityStatusEnum.OUT_OF_OFFICE]: PillVariantEnum.DEFAULT,
};

export const AVAILABILITY_ICON: Record<AvailabilityStatusEnum, IconType> = {
  [AvailabilityStatusEnum.AVAILABLE]: FaCheckCircle,
  [AvailabilityStatusEnum.BUSY]: FaClock,
  [AvailabilityStatusEnum.ON_LEAVE]: FaUmbrellaBeach,
  [AvailabilityStatusEnum.OUT_OF_OFFICE]: FaPlaneDeparture,
};

/** Calendar fills; every status keeps its icon as well, so colour is never the only cue. */
export const AVAILABILITY_CELL: Record<AvailabilityStatusEnum, string> = {
  [AvailabilityStatusEnum.AVAILABLE]: 'bg-normal-soft text-normal',
  [AvailabilityStatusEnum.BUSY]: 'bg-watch-soft text-watch',
  [AvailabilityStatusEnum.ON_LEAVE]: 'bg-info-soft text-info',
  [AvailabilityStatusEnum.OUT_OF_OFFICE]: 'bg-line text-ink',
};

/** Solid marker for a status that lasts only part of a day. */
export const AVAILABILITY_ACCENT: Record<AvailabilityStatusEnum, string> = {
  [AvailabilityStatusEnum.AVAILABLE]: 'bg-normal',
  [AvailabilityStatusEnum.BUSY]: 'bg-watch',
  [AvailabilityStatusEnum.ON_LEAVE]: 'bg-info',
  [AvailabilityStatusEnum.OUT_OF_OFFICE]: 'bg-ink-muted',
};

/** Leading edge of a timeline bar. */
export const AVAILABILITY_EDGE: Record<AvailabilityStatusEnum, string> = {
  [AvailabilityStatusEnum.AVAILABLE]: 'border-normal',
  [AvailabilityStatusEnum.BUSY]: 'border-watch',
  [AvailabilityStatusEnum.ON_LEAVE]: 'border-info',
  [AvailabilityStatusEnum.OUT_OF_OFFICE]: 'border-ink-muted',
};

export const formatUntil = (iso: string | null) => (iso ? `until ${formatDateTime(iso)}` : 'until marked available');

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

export const formatShortUntil = (iso: string | null) => {
  if (!iso) return null;
  const end = new Date(iso);
  return sameDay(end, new Date())
    ? end.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    : end.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

/** The current status in words: for the signed-in user, or for a colleague when their `name` is given. */
export function describeAvailability(status: AvailabilityStatusEnum, until: string | null, name?: string): string {
  if (status === AvailabilityStatusEnum.AVAILABLE) {
    return name
      ? `${name} is available. New patients can be assigned to them.`
      : "You're available. New patients can be assigned to you.";
  }
  const subject = name ? `${name} is` : "You're";
  const label = AVAILABILITY_LABEL[status].toLowerCase();
  const when = formatShortUntil(until);
  if (when) return `${subject} ${label} until ${when}. ${name ? 'They' : 'You'}'ll be available again automatically.`;
  return name ? `${name} is ${label} until marked available.` : `You're ${label} until you mark yourself available.`;
}

export const minutesLeftToday = (cap: number) => {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return Math.max(1, Math.min(cap, Math.round((midnight.getTime() - now.getTime()) / 60_000)));
};
