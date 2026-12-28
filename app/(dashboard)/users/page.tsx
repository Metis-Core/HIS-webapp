'use client';

import { useState } from 'react';
import { FaPlus, FaUserClock, FaUsersCog } from 'react-icons/fa';
import {
  Button,
  DataTable,
  EmptyState,
  Input,
  PageHeader,
  Pagination,
  Pill,
  RowAction,
  Stats,
  Tabs,
  UserDrawer,
} from '@/components';
import AvailabilityAdmin from '@/components/availability/availability-admin';
import { ButtonVariantEnum, ModalDrawerModeEnum, PillVariantEnum, StatVariantEnum, UserStatusEnum } from '@/enum';
import { useListTotal, usePagedSearch, useUsers } from '@/hooks';
import { toastPromise } from '@/helpers/toast';
import usersService from '@/helpers/users.service';
import type { ICreateUserDto, IUpdateUserDto, IUser, UserFormValues } from '@/interfaces';
import { DepartmentEnum, UserRoleEnum } from '@/enum/user.enum';
import { useConfirm } from '@/providers';

const statusVariant: Record<UserStatusEnum, PillVariantEnum> = {
  [UserStatusEnum.ACTIVE]: PillVariantEnum.SUCCESS,
  [UserStatusEnum.INACTIVE]: PillVariantEnum.DEFAULT,
  [UserStatusEnum.SUSPENDED]: PillVariantEnum.DANGER,
  [UserStatusEnum.PENDING_RESET]: PillVariantEnum.WARNING,
};

type TabId = 'accounts' | 'availability';

export default function UsersPage() {
  const confirm = useConfirm();
  const [tab, setTab] = useState<TabId>('accounts');
  const [drawerMode, setDrawerMode] = useState<ModalDrawerModeEnum | null>(null);
  const [selected, setSelected] = useState<IUser | null>(null);
  const { page, setPage, search, setSearch, debouncedSearch } = usePagedSearch();

  const { users, pagination, createUser, updateUser, removeUser } = useUsers({ page, search: debouncedSearch });
  // Counts come from the server so they cover every account, not just this page.
  const activeCount = useListTotal(usersService.buildListUrl({ status: UserStatusEnum.ACTIVE, limit: 1 }));
  const inactiveCount = useListTotal(usersService.buildListUrl({ status: UserStatusEnum.INACTIVE, limit: 1 }));
  const suspendedCount = useListTotal(usersService.buildListUrl({ status: UserStatusEnum.SUSPENDED, limit: 1 }));
  const allCount = useListTotal(usersService.buildListUrl({ limit: 1 }));

  const stats = [
    { label: 'Active', value: activeCount, icon: FaUsersCog, variant: StatVariantEnum.Green },
    { label: 'Inactive', value: inactiveCount, icon: FaUsersCog, variant: StatVariantEnum.Amber },
    { label: 'Suspended', value: suspendedCount, icon: FaUsersCog, variant: StatVariantEnum.Amber },
    { label: 'Total', value: allCount, icon: FaUsersCog, variant: StatVariantEnum.Blue },
  ];

  const openAdd = () => {
    setSelected(null);
    setDrawerMode(ModalDrawerModeEnum.ADD);
  };
  const openEdit = (u: IUser) => {
    setSelected(u);
    setDrawerMode(ModalDrawerModeEnum.EDIT);
  };
  const closeDrawer = () => {
    setDrawerMode(null);
    setSelected(null);
  };

  const save = async (values: UserFormValues) => {
    const payload: ICreateUserDto | IUpdateUserDto = {
      username: values.username,
      email: values.email,
      password: values.password || (undefined as unknown as string),
      role: values.role as UserRoleEnum,
      department: values.department as DepartmentEnum,
      status: values.status as UserStatusEnum,
    };
    const { password, ...rest } = payload;
    const result = selected
      ? await toastPromise(updateUser(selected.id, password ? payload : rest), {
          loading: 'Saving user…',
          success: 'User updated',
          error: "Couldn't save — retry",
        })
      : await toastPromise(createUser(payload as ICreateUserDto), {
          loading: 'Creating user…',
          success: 'User created',
          error: "Couldn't create — retry",
        });
    if (result.ok) closeDrawer();
    return result.ok;
  };

  const remove = async (u: IUser) => {
    const ok = await confirm({ title: `Remove ${u.username}?`, confirmLabel: 'Remove user', danger: true });
    if (!ok) return;
    await toastPromise(removeUser(u.id), {
      loading: 'Removing…',
      success: 'User removed',
      error: "Couldn't remove — retry",
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        description="Staff accounts with roles and department assignment."
        action={
          <Button type="button" variant={ButtonVariantEnum.PRIMARY} onClick={openAdd}>
            <FaPlus className="text-xs" />
            New user
          </Button>
        }
      />

      <Stats items={stats} />

      <Tabs<TabId>
        tabs={[
          { id: 'accounts', label: 'Accounts', icon: FaUsersCog },
          { id: 'availability', label: 'Availability', icon: FaUserClock },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'availability' && <AvailabilityAdmin />}

      {tab === 'accounts' && (
        <>
          <Input
            className="max-w-sm"
            placeholder="Search username / email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {users.length === 0 ? (
            search.trim() ? (
              <EmptyState message="No users match your search" icon={FaUsersCog} />
            ) : (
              <EmptyState message="No users yet" icon={FaUsersCog} actionLabel="Add user" onAction={openAdd} />
            )
          ) : (
            <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
              <DataTable
                rows={users}
                rowKey={(u) => u.id}
                columns={[
                  { key: 'username', header: 'Username', className: 'font-medium text-ink', cell: (u) => u.username },
                  { key: 'email', header: 'Email', className: 'text-ink-muted', cell: (u) => u.email },
                  {
                    key: 'role',
                    header: 'Role',
                    className: 'capitalize text-ink',
                    cell: (u) => u.role.replaceAll('_', ' '),
                  },
                  {
                    key: 'department',
                    header: 'Department',
                    className: 'capitalize text-ink-muted',
                    cell: (u) => u.department?.replaceAll('_', ' ') ?? '—',
                  },
                  {
                    key: 'status',
                    header: 'Status',
                    cell: (u) => (
                      <Pill variant={statusVariant[u.status] ?? PillVariantEnum.DEFAULT}>
                        {u.status.replaceAll('_', ' ')}
                      </Pill>
                    ),
                  },
                  {
                    key: 'actions',
                    header: 'Actions',
                    align: 'right',
                    cell: (u) => (
                      <div className="flex justify-end gap-3">
                        <RowAction onClick={() => openEdit(u)}>Edit</RowAction>
                        <RowAction danger onClick={() => remove(u)}>
                          Delete
                        </RowAction>
                      </div>
                    ),
                  },
                ]}
              />
              <Pagination {...pagination} onPageChange={setPage} label="Users pages" />
            </div>
          )}
        </>
      )}

      <UserDrawer mode={drawerMode} user={selected} onClose={closeDrawer} onSave={save} onEdit={openEdit} />
    </div>
  );
}
