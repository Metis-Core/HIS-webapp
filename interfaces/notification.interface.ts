import type { IBaseEntity } from './base.interface';
import type {
  NotificationChannelEnum,
  NotificationPriorityEnum,
  NotificationStatusEnum,
  NotificationTypeEnum,
} from '@/enum';

export interface INotification extends IBaseEntity {
  userId: string;
  type: NotificationTypeEnum;
  channel: NotificationChannelEnum;
  priority: NotificationPriorityEnum;
  status: NotificationStatusEnum;
  title: string;
  body: string;
  actionUrl?: string | null;
  resourceType?: string | null;
  resourceId?: string | null;
  readAt?: Date | null;
}

export interface ICreateNotificationDto {
  userId: string;
  type?: NotificationTypeEnum;
  channel?: NotificationChannelEnum;
  priority?: NotificationPriorityEnum;
  title: string;
  body: string;
  actionUrl?: string;
  resourceType?: string;
  resourceId?: string;
}

export type IUpdateNotificationDto = Partial<ICreateNotificationDto>;

export interface INotificationFilters {
  page?: number;
  limit?: number;
  userId?: string;
  status?: NotificationStatusEnum;
  priority?: NotificationPriorityEnum;
  type?: NotificationTypeEnum;
}

export interface IUnreadCountResponse {
  unread: number;
}

export interface IMarkAllReadResponse {
  updated: number;
}

/** The fields of a notification the catch-up panel shows. */
export interface INotificationDigest {
  id: string;
  title: string;
  body: string;
  actionUrl: string | null;
  type: NotificationTypeEnum;
  priority: NotificationPriorityEnum;
  createdAt: string;
}

/** Unread normal/low notifications for one module (the first path segment of their link, or "general"). */
export interface INotificationGroup {
  module: string;
  count: number;
  latest: INotificationDigest;
}

/** GET /notifications/me/summary. Message notifications are left out of urgent, groups and byModule. */
export interface INotificationSummary {
  unread: number;
  /** Up to 20 unread critical/high notifications, newest first. */
  urgent: INotificationDigest[];
  /** Newest group first. */
  groups: INotificationGroup[];
  byModule: Record<string, number>;
  /** Links of unread notifications of any type, so opening one of these pages marks them read. */
  urls: string[];
}

/** POST /notifications/me/read: every given filter must match; at least one is required. */
export interface IMarkNotificationsReadDto {
  actionUrl?: string;
  module?: string;
  type?: NotificationTypeEnum;
  priorities?: NotificationPriorityEnum[];
}
