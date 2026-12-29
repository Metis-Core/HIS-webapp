'use client';

import { useMemo, useSyncExternalStore } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import { NotificationEndpointEnum } from '@/enum';
import notificationsService from '@/helpers/notifications.service';
import { parsePopUpAlerts, readStoredPopUpAlerts, subscribeToPopUpAlerts } from '@/helpers/pop-up-alerts';
import type {
  IMarkNotificationsReadDto,
  INotification,
  INotificationFilters,
  INotificationSummary,
  IUnreadCountResponse,
} from '@/interfaces';
import { keyStartsWith, useCrudList, usePagedList } from './use-crud-list';

const isNotificationKey = keyStartsWith(NotificationEndpointEnum.BASE);

// Fallback only: the live stream refreshes every /notifications key the moment something arrives.
const SUMMARY_REFRESH_MS = 60_000;

export function useNotifications(filters: INotificationFilters = {}) {
  const list = useCrudList(notificationsService, filters, { invalidates: isNotificationKey });
  return {
    notifications: list.items,
    total: list.total,
    pagination: list.pagination,
    isLoading: list.isLoading,
    error: list.error,
    createNotification: list.create,
    removeNotification: list.remove,
  };
}

export function useMyNotifications(filters: INotificationFilters = {}) {
  const list = usePagedList<INotification>(
    notificationsService.buildMineUrl(filters),
    filters.limit,
    isNotificationKey,
  );
  return {
    notifications: list.items,
    total: list.total,
    pagination: list.pagination,
    isLoading: list.isLoading,
    error: list.error,
    markAsRead: (id: string) => list.thenInvalidate(notificationsService.markAsRead(id)),
    markAllRead: () => list.thenInvalidate(notificationsService.markAllRead()),
    archive: (id: string) => list.thenInvalidate(notificationsService.archive(id)),
  };
}

export function useUnreadNotificationsCount() {
  const { data, error, isLoading, mutate } = useSWR<IUnreadCountResponse>(NotificationEndpointEnum.UNREAD_COUNT);
  return {
    unread: data?.unread ?? 0,
    isLoading,
    error,
    refresh: mutate,
  };
}

/** What is unread for the catch-up panel, bell and sidebar; every read refreshes all notification views. */
export function useNotificationSummary(enabled = true) {
  const { mutate } = useSWRConfig();
  const {
    data,
    error,
    isLoading,
    mutate: refresh,
  } = useSWR<INotificationSummary>(enabled ? NotificationEndpointEnum.SUMMARY : null, {
    refreshInterval: SUMMARY_REFRESH_MS,
  });

  const actions = useMemo(() => {
    const thenInvalidate = async <R>(work: Promise<R>): Promise<R> => {
      const result = await work;
      await mutate(isNotificationKey);
      return result;
    };
    return {
      markRead: (id: string) => thenInvalidate(notificationsService.markAsRead(id)),
      markMatchingRead: (dto: IMarkNotificationsReadDto) => thenInvalidate(notificationsService.markMatchingRead(dto)),
      markAllRead: () => thenInvalidate(notificationsService.markAllRead()),
    };
  }, [mutate]);

  return { summary: data, error, isLoading, refresh, ...actions };
}

/** The Settings pop-up switches, kept current when they change on the Settings page or in another tab. */
export function usePopUpAlerts() {
  const stored = useSyncExternalStore(subscribeToPopUpAlerts, readStoredPopUpAlerts, () => null);
  return useMemo(() => parsePopUpAlerts(stored), [stored]);
}
