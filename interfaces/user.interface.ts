import type { DepartmentEnum, ModalDrawerModeEnum, SortOrderEnum, UserRoleEnum, UserStatusEnum } from '@/enum';
import type { IBaseEntity } from './base.interface';

export interface IUser extends IBaseEntity {
  email: string;
  username: string;
  role: UserRoleEnum;
  department: DepartmentEnum;
  status: UserStatusEnum;
  passwordLastChangedAt?: Date | null;
  firstName?: string;
  lastName?: string;
  phone?: string;
  mustResetPassword?: boolean;
  /** When the user finished the welcome tour; null until then. */
  onboardedAt?: string | null;
}

export interface ICreateUserDto {
  email: string;
  username: string;
  password: string;
  role?: UserRoleEnum;
  department: DepartmentEnum;
  status?: UserStatusEnum;
}

export interface IUpdateUserDto {
  email?: string;
  username?: string;
  password?: string;
  role?: UserRoleEnum;
  department?: DepartmentEnum;
  status?: UserStatusEnum;
}

export interface IUserFilters {
  page?: number;
  limit?: number;
  role?: UserRoleEnum;
  department?: DepartmentEnum;
  status?: UserStatusEnum;
  search?: string;
  sortOrder?: SortOrderEnum;
}

export type UserFormValues = {
  username: string;
  email: string;
  password: string;
  role: string;
  department: string;
  status: string;
};

export interface IUserDrawerProps {
  mode: ModalDrawerModeEnum | null;
  user: IUser | null;
  onClose: () => void;
  /** Resolves true when the user was saved; the form keeps what was typed otherwise. */
  onSave: (values: UserFormValues) => Promise<boolean>;
  onEdit: (user: IUser) => void;
}
