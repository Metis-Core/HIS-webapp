'use client';

import { useId } from 'react';
import * as Yup from 'yup';
import { format } from 'date-fns';
import { FaLock } from 'react-icons/fa';
import Drawer from './drawer';
import Button from '../buttons/button';
import Form from '../forms/form';
import FormDropdown from '../forms/form-dropdown';
import FormInput from '../forms/form-input';
import { FormPasswordChecklist } from '../forms/password-checklist';
import Input from '../inputs/input';
import { isValidPassword, type IPasswordContext } from '@/helpers/password-policy';
import { usePasswordPolicy } from '@/hooks';
import { useAuth } from '@/providers';
import Pill from '../pills/pill';
import { ButtonVariantEnum, ModalDrawerModeEnum } from '@/enum';
import { DepartmentEnum, UserRoleEnum, UserStatusEnum } from '@/enum/user.enum';
import { roleLabel, statusVariants } from '@/data/users';
import type { IUserDrawerProps, UserFormValues } from '@/interfaces';

const roleOptions = Object.values(UserRoleEnum).map((role) => ({ label: roleLabel(role), value: role }));
const departmentOptions = Object.values(DepartmentEnum).map((department) => ({
  label: roleLabel(department),
  value: department,
}));
const statusOptions = Object.values(UserStatusEnum).map((status) => ({ label: roleLabel(status), value: status }));

const emptyValues: UserFormValues = {
  username: '',
  email: '',
  password: '',
  role: UserRoleEnum.RECEPTIONIST,
  department: DepartmentEnum.RECEPTION,
  status: UserStatusEnum.ACTIVE,
};

type KnownNames = Pick<IPasswordContext, 'firstName' | 'lastName'>;

function buildSchema(mode: ModalDrawerModeEnum | null, minLength: number, names: KnownNames) {
  const meetsRules = (value: string, form: { username?: string; email?: string }) =>
    isValidPassword(value, minLength, { ...names, username: form.username, email: form.email });
  return Yup.object({
    username: Yup.string()
      .required('Username is required')
      .matches(/^[a-zA-Z0-9._-]{3,32}$/, 'Use 3-32 letters, numbers, dots, dashes or underscores'),
    email: Yup.string().email('Enter a valid email').required('Email is required'),
    password:
      mode === ModalDrawerModeEnum.ADD
        ? Yup.string()
            .required('Password is required')
            .test('policy', 'Password does not meet the rules below', function (value) {
              return meetsRules(value ?? '', this.parent);
            })
        : Yup.string().test('policy', 'Password does not meet the rules below', function (value) {
            return !value || meetsRules(value, this.parent);
          }),
    role: Yup.string().oneOf(Object.values(UserRoleEnum)).required('Role is required'),
    department: Yup.string().oneOf(Object.values(DepartmentEnum)).required('Department is required'),
    status: Yup.string().oneOf(Object.values(UserStatusEnum)).required('Status is required'),
  });
}

function ViewField({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-400">{label}</dt>
      <dd className="mt-1 text-zinc-900">{value?.trim() ? value : '—'}</dd>
    </div>
  );
}

/** Shown instead of a dropdown for a value the signed-in admin may not change on their own account. */
function LockedField({ label, value, hintId }: { label: string; value: string; hintId: string }) {
  return (
    <Input
      label={label}
      value={roleLabel(value)}
      readOnly
      aria-describedby={hintId}
      className="read-only:bg-surface read-only:text-ink-muted"
    />
  );
}

export default function UserDrawer({ mode, user, onClose, onSave, onEdit }: IUserDrawerProps) {
  const { minLength } = usePasswordPolicy();
  const { user: signedIn } = useAuth();
  const ownAccountHint = useId();
  const isOwnAccount = mode === ModalDrawerModeEnum.EDIT && Boolean(user) && user?.id === signedIn?.id;
  const title =
    mode === ModalDrawerModeEnum.ADD ? 'Add user' : mode === ModalDrawerModeEnum.EDIT ? 'Edit user' : 'User details';

  const initialValues: UserFormValues = user
    ? {
        username: user.username,
        email: user.email,
        password: '',
        role: user.role,
        department: user.department,
        status: user.status,
      }
    : emptyValues;

  return (
    <Drawer open={mode !== null} onClose={onClose} title={title} width="w-125">
      {mode === ModalDrawerModeEnum.VIEW && user ? (
        <div className="flex flex-col gap-8">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-800 text-xl font-bold text-white">
              {user.username.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="text-xl font-bold text-zinc-900">{user.username}</p>
              <Pill variant={statusVariants[user.status]}>{user.status}</Pill>
            </div>
          </div>

          <dl className="grid gap-4 sm:grid-cols-2">
            <ViewField label="Email" value={user.email} />
            <ViewField label="Role" value={roleLabel(user.role)} />
            <ViewField label="Department" value={roleLabel(user.department)} />
            <ViewField
              label="Password last changed"
              value={user.passwordLastChangedAt ? format(new Date(user.passwordLastChangedAt), 'dd MMM yyyy') : 'Never'}
            />
          </dl>

          <div className="flex justify-end gap-3 border-t border-zinc-100 pt-5">
            <Button type="button" variant={ButtonVariantEnum.DANGER} onClick={onClose}>
              Close
            </Button>
            <Button type="button" onClick={() => onEdit(user)}>
              Edit user
            </Button>
          </div>
        </div>
      ) : (
        <Form
          key={user?.id ?? 'new'}
          initialValues={initialValues}
          validationSchema={buildSchema(mode, minLength, {
            firstName: user?.firstName,
            lastName: user?.lastName,
          })}
          onSubmit={async (values, { resetForm }) => {
            if (await onSave(values)) resetForm();
          }}
          className="flex h-full flex-col gap-4"
        >
          <FormInput name="username" label="Username" placeholder="Username" required />
          <FormInput name="email" label="Email" type="email" placeholder="Email" required />
          <FormInput
            name="password"
            label={mode === ModalDrawerModeEnum.EDIT ? 'New password' : 'Password'}
            type="password"
            placeholder={mode === ModalDrawerModeEnum.EDIT ? 'Leave blank to keep current password' : 'Password'}
            required={mode === ModalDrawerModeEnum.ADD}
          />
          <FormPasswordChecklist
            name="password"
            contextFields={{ username: 'username', email: 'email' }}
            context={{ firstName: user?.firstName, lastName: user?.lastName }}
          />
          {!isOwnAccount && (
            <p className="text-xs text-ink-muted">
              {mode === ModalDrawerModeEnum.ADD
                ? 'This password is temporary: they choose their own when they first sign in.'
                : 'A new password set here is temporary: they choose their own when they next sign in.'}
            </p>
          )}
          {isOwnAccount && user ? (
            <LockedField label="Role" value={user.role} hintId={ownAccountHint} />
          ) : (
            <FormDropdown name="role" label="Role" options={roleOptions} placeholder="Select role" />
          )}
          <FormDropdown
            name="department"
            label="Department"
            options={departmentOptions}
            placeholder="Select department"
          />
          {isOwnAccount && user ? (
            <>
              <LockedField label="Status" value={user.status} hintId={ownAccountHint} />
              <p id={ownAccountHint} className="flex items-center gap-1.5 text-xs text-ink-muted">
                <FaLock aria-hidden className="h-3 w-3" />
                You can&apos;t change your own role or status
              </p>
            </>
          ) : (
            mode === ModalDrawerModeEnum.EDIT && (
              <FormDropdown name="status" label="Status" options={statusOptions} placeholder="Select status" />
            )
          )}

          <Button type="submit" className="mt-2 w-full justify-center">
            {mode === ModalDrawerModeEnum.EDIT ? 'Save changes' : 'Add user'}
          </Button>
        </Form>
      )}
    </Drawer>
  );
}
