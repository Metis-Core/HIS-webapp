import { toast } from 'sonner';
import { NotificationPriorityEnum } from '@/enum';
import type { INotification } from '@/interfaces';
import { popsUp, readPopUpAlerts } from './pop-up-alerts';

const shown = new Set<string>();

const URGENT_REMINDER_ID = 'catch-up-urgent-reminder';

type ToastableNotification = Pick<INotification, 'id' | 'title' | 'body' | 'type' | 'priority' | 'actionUrl'>;

/**
 * Shows a toast once per notification id, whichever channel (live stream or polling) sees it first, unless the
 * person turned that kind of pop-up off in Settings. Critical ones always show.
 */
export function showNotificationToast(notification: ToastableNotification, open: (url: string) => void): void {
  if (shown.has(notification.id) || !popsUp(notification, readPopUpAlerts())) return;
  shown.add(notification.id);

  const urgent =
    notification.priority === NotificationPriorityEnum.CRITICAL ||
    notification.priority === NotificationPriorityEnum.HIGH;
  const show = urgent ? toast.warning : toast;

  show(notification.title, {
    description: notification.body,
    duration: notification.priority === NotificationPriorityEnum.CRITICAL ? 12_000 : 6_000,
    action: {
      label: 'Open',
      onClick: () => open(notification.actionUrl || '/notifications'),
    },
  });
}

/** One reminder that stays until dismissed; showing it again replaces it instead of stacking a second one. */
export function showUrgentReminder(message: string, review: () => void): void {
  toast.warning(message, {
    id: URGENT_REMINDER_ID,
    duration: Infinity,
    action: { label: 'Review', onClick: review },
  });
}

export function dismissUrgentReminder(): void {
  toast.dismiss(URGENT_REMINDER_ID);
}
