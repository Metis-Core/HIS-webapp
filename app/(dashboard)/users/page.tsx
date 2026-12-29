'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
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
import { useListTotal, usePagedSearch, useUserById, useUsers } from '@/hooks';
import { toastPromise } from '@/helpers/toast';
import usersService from '@/helpers/users.service';
import type { ICreateUserDto, IUpdateUserDto, IUser, UserFormValues } from '@/interfaces';
import { DepartmentEnum, UserRoleEnum } from '@/enum/user.enum';
import { useAuth, useConfirm } from '@/providers';

const statusVariant: Record<UserStatusEnum, PillVariantEnum> = {
  [UserStatusEnum.ACTIVE]: PillVariantEnum.SUCCESS,
  [UserStatusEnum.INACTIVE]: PillVariantEnum.DEFAULT,
  [UserStatusEnum.SUSPENDED]: PillVariantEnum.DANGER,
  [UserStatusEnum.PENDING_RESET]: PillVariantEnum.WARNING,
};

type TabId = 'accounts' | 'availability';

/** `/users?user=<id>` (e.g. from a password reset request) opens that person's account once it has loaded. */
const USER_PARAM = 'user';

export default function UsersPage() {
  const confirm = useConfirm();
  const { user: signedIn, refreshUser } = useAuth();
  const [tab, setTab] = useState<TabId>('accounts');
  const [drawerMode, setDrawerMode] = useState<ModalDrawerModeEnum | null>(null);
  const [selected, setSelected] = useState<IUser | null>(null);
  const { page, setPage, search, setSearch, debouncedSearch } = usePagedSearch();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const linkedId = searchParams.get(USER_PARAM);
  const { user: linkedUser, error: linkedError } = useUserById(linkedId);
  // Closing hides the linked account at once; the address bar catches up a moment later.
  const [closedLink, setClosedLink] = useState<string | null>(null);
  if (closedLink !== null && closedLink !== linkedId) setClosedLink(null);
  const linked = linkedId && linkedId !== closedLink && linkedUser?.id === linkedId ? linkedUser : null;
  const drawerUser = linked ?? selected;
  const mode = linked ? ModalDrawerModeEnum.EDIT : drawerMode;

  // Native history keeps the list where it is while the address bar drops the link.
  const dropLinkFromUrl = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    if (!params.has(USER_PARAM)) return;
    params.delete(USER_PARAM);
    const query = params.toString();
    window.history.replaceState(null, '', query ? `${pathname}?${query}` : pathname);
  }, [pathname]);

  const forgetLink = () => {
    if (linkedId) setClosedLink(linkedId);
    dropLinkFromUrl();
  };

  useEffect(() => {
    if (!linkedId || !linkedError) return;
    toast.error("Couldn't open that account. It may have been removed.");
    dropLinkFromUrl();
  }, [linkedId, linkedError, dropLinkFromUrl]);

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
    forgetLink();
    setSelected(null);
    setDrawerMode(ModalDrawerModeEnum.ADD);
  };
  const openEdit = (u: IUser) => {
    forgetLink();
    setSelected(u);
    setDrawerMode(ModalDrawerModeEnum.EDIT);
  };
  const closeDrawer = () => {
    forgetLink();
    setDrawerMode(null);
    setSelected(null);
  };

  const save = async (values: UserFormValues) => {
    const ownAccount = drawerUser !== null && drawerUser.id === signedIn?.id;
    const details: IUpdateUserDto = {
      username: values.username,
      email: values.email,
      department: values.department as DepartmentEnum,
      ...(values.password ? { password: values.password } : {}),
    };
    // The API refuses anyone's own role and status; a new account starts on a temporary password (pending reset).
    const result = drawerUser
      ? await toastPromise(
          updateUser(
            drawerUser.id,
            ownAccount
              ? details
              : { ...details, role: values.role as UserRoleEnum, status: values.status as UserStatusEnum },
          ),
          { loading: 'Saving user…', success: 'User updated', error: "Couldn't save — retry" },
        )
      : await toastPromise(createUser({ ...details, role: values.role as UserRoleEnum } as ICreateUserDto), {
          loading: 'Creating user…',
          success: 'User created',
          error: "Couldn't create — retry",
        });
    if (result.ok) {
      closeDrawer();
      if (ownAccount) void refreshUser();
    }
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

      <UserDrawer mode={mode} user={drawerUser} onClose={closeDrawer} onSave={save} onEdit={openEdit} />
    </div>
  );
}
