import { NotificationPriorityEnum, NotificationTypeEnum } from '@/enum/notification.enum';

/** Kept under the key the Settings page has always used, so choices made before still apply. */
export const POP_UP_ALERTS_KEY = 'his:notification-prefs';
/** Fired in this tab when the choices change; other tabs hear the browser's storage event. */
export const POP_UP_ALERTS_EVENT = 'his:pop-up-alerts-changed';

export type PopUpAlert = 'labResults' | 'prescriptions' | 'queueUpdates' | 'systemAlerts';
export type PopUpAlerts = Record<PopUpAlert, boolean>;

export const DEFAULT_POP_UP_ALERTS: PopUpAlerts = {
  labResults: true,
  prescriptions: true,
  queueUpdates: true,
  systemAlerts: true,
};

const ALERT_FOR_TYPE: Partial<Record<NotificationTypeEnum, PopUpAlert>> = {
  [NotificationTypeEnum.LAB_RESULT]: 'labResults',
  [NotificationTypeEnum.LAB_ORDER]: 'labResults',
  [NotificationTypeEnum.PRESCRIPTION]: 'prescriptions',
  [NotificationTypeEnum.QUEUE]: 'queueUpdates',
  [NotificationTypeEnum.VISIT]: 'queueUpdates',
};

/** The Settings switch that decides whether this type pops up; messages, stock and other notices share the last one. */
export const popUpAlertFor = (type: NotificationTypeEnum): PopUpAlert => ALERT_FOR_TYPE[type] ?? 'systemAlerts';

/** Critical notifications always pop up; the rest only when their switch is on. */
export const popsUp = (
  notification: { type: NotificationTypeEnum; priority: NotificationPriorityEnum },
  alerts: PopUpAlerts,
): boolean => notification.priority === NotificationPriorityEnum.CRITICAL || alerts[popUpAlertFor(notification.type)];

export function parsePopUpAlerts(raw: string | null): PopUpAlerts {
  if (!raw) return DEFAULT_POP_UP_ALERTS;
  try {
    const stored = JSON.parse(raw) as Partial<Record<PopUpAlert, unknown>> | null;
    const pick = (key: PopUpAlert) => {
      const value = stored?.[key];
      return typeof value === 'boolean' ? value : DEFAULT_POP_UP_ALERTS[key];
    };
    return {
      labResults: pick('labResults'),
      prescriptions: pick('prescriptions'),
      queueUpdates: pick('queueUpdates'),
      systemAlerts: pick('systemAlerts'),
    };
  } catch {
    return DEFAULT_POP_UP_ALERTS;
  }
}

/** The stored text, so React can compare snapshots cheaply; null on the server or when storage is blocked. */
export function readStoredPopUpAlerts(): string | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage.getItem(POP_UP_ALERTS_KEY);
  } catch {
    return null;
  }
}

export const readPopUpAlerts = (): PopUpAlerts => parsePopUpAlerts(readStoredPopUpAlerts());

export function savePopUpAlerts(alerts: PopUpAlerts): void {
  window.localStorage.setItem(POP_UP_ALERTS_KEY, JSON.stringify(alerts));
  window.dispatchEvent(new Event(POP_UP_ALERTS_EVENT));
}

export function subscribeToPopUpAlerts(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === POP_UP_ALERTS_KEY) onChange();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(POP_UP_ALERTS_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(POP_UP_ALERTS_EVENT, onChange);
  };
}
