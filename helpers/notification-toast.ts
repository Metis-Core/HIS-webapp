import { toast } from 'sonner';
import { NotificationPriorityEnum } from '@/enum';
import type { INotification } from '@/interfaces';

const shown = new Set<string>();

const URGENT_REMINDER_ID = 'catch-up-urgent-reminder';

type ToastableNotification = Pick<INotification, 'id' | 'title' | 'body' | 'priority' | 'actionUrl'>;

/** Shows a toast once per notification id, whichever channel (live stream or polling) sees it first. */
export function showNotificationToast(notification: ToastableNotification, open: (url: string) => void): void {
  if (shown.has(notification.id)) return;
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
