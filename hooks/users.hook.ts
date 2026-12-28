'use client';

import useSWR from 'swr';
import { UserEndpointEnum } from '@/enum';
import usersService from '@/helpers/users.service';
import type { IUser, IUserFilters } from '@/interfaces';
import { keyStartsWith, useCrudList } from './use-crud-list';

export function useUsers(filters: IUserFilters = {}) {
  const list = useCrudList(usersService, filters, { invalidates: keyStartsWith(UserEndpointEnum.BASE) });
  return {
    users: list.items,
    total: list.total,
    pagination: list.pagination,
    page: list.pagination.page,
    limit: list.pagination.limit,
    isLoading: list.isLoading,
    error: list.error,
    createUser: list.create,
    updateUser: list.update,
    removeUser: list.remove,
  };
}

export function useUserById(id: string | null | undefined) {
  const key = id ? `${UserEndpointEnum.BASE}/${id}` : null;
  const { data, error, isLoading, mutate } = useSWR<IUser>(key);
  return { user: data, isLoading, error, mutate };
}
