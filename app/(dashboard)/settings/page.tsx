'use client';

import { useEffect, useId, useState } from 'react';
import { toast } from 'sonner';
import { FaBell, FaCog, FaKey, FaUser } from 'react-icons/fa';
import { Button, EmptyState, Input, PageHeader, Pill, Tabs } from '@/components';
import { ButtonVariantEnum, PillVariantEnum } from '@/enum';
import { useAuth } from '@/providers';
import usersService from '@/helpers/users.service';
import authService from '@/helpers/auth.service';
import { formatDay } from '@/helpers/format';
import { RoleGroups } from '@/helpers/role-groups';
import { toastPromise } from '@/helpers/toast';
import PasswordChecklist from '@/components/forms/password-checklist';
import PasswordMatch from '@/components/forms/password-match';
import { isValidPassword } from '@/helpers/password-policy';
import { savePopUpAlerts, type PopUpAlert } from '@/helpers/pop-up-alerts';
import { usePasswordPolicy } from '@/hooks';
import { usePopUpAlerts } from '@/hooks/notifications.hook';

type TabId = 'profile' | 'security' | 'preferences';

/** Each switch covers the notification types mapped to it in helpers/pop-up-alerts.ts. */
const POP_UP_ROWS: { key: PopUpAlert; label: string; hint: string }[] = [
  { key: 'labResults', label: 'Lab', hint: 'Results ready, and new or cancelled lab orders' },
  { key: 'prescriptions', label: 'Prescriptions', hint: 'New prescriptions and dispensing updates' },
  { key: 'queueUpdates', label: 'Patients and queue', hint: 'Check-ins and patients ready for you' },
  {
    key: 'systemAlerts',
    label: 'Messages and system',
    hint: 'Messages, stock alerts, password reset requests and other notices',
  },
];

export default function SettingsPage() {
  const [tab, setTab] = useState<TabId>('profile');
  const { user, refreshUser } = useAuth();

  return (
    <div className="flex flex-col gap-5">
      <PageHeader description="Your profile, password and pop-up alerts. Manage staff on the Users page." />

      <Tabs<TabId>
        tabs={[
          { id: 'profile', label: 'Profile', icon: FaUser },
          { id: 'security', label: 'Security', icon: FaKey },
          { id: 'preferences', label: 'Preferences', icon: FaBell },
        ]}
        active={tab}
        onChange={setTab}
      />

      {!user ? (
        <EmptyState message="Sign in to manage your settings" icon={FaCog} />
      ) : tab === 'profile' ? (
        <ProfileCard onSaved={() => refreshUser()} />
      ) : tab === 'security' ? (
        <SecurityCard />
      ) : (
        <PreferencesCard />
      )}
    </div>
  );
}

function ProfileCard({ onSaved }: { onSaved: () => void }) {
  const { user } = useAuth();
  const [values, setValues] = useState({ username: '', email: '', currentPassword: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) setValues({ username: user.username, email: user.email, currentPassword: '' });
  }, [user]);

  if (!user) return null;

  // Everyone may change their username (re-confirming their password); email stays admin-managed
  // until there is a way to verify a new address (C-1 follow-up).
  const isAdmin = (RoleGroups.ADMINS as readonly string[]).includes(user.role);
  const usernameDirty = values.username.trim() !== user.username;
  const emailDirty = isAdmin && values.email.trim() !== user.email;
  const needsPassword = usernameDirty && !isAdmin;
  const dirty = usernameDirty || emailDirty;
  const canSubmit = dirty && (!needsPassword || values.currentPassword.length > 0);

  const save = () =>
    isAdmin
      ? usersService.update(user.id, { username: values.username.trim(), email: values.email.trim() })
      : authService.updateProfile(values.username.trim(), values.currentPassword);

  const submit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    const result = await toastPromise(save(), {
      loading: 'Saving profile…',
      success: 'Profile updated',
      error: "Couldn't save — retry",
    });
    setBusy(false);
    if (!result.ok) return;
    setValues((s) => ({ ...s, currentPassword: '' }));
    onSaved();
  };

  return (
    <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface-raised p-5">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">Profile</h2>
          <p className="text-xs text-ink-muted">
            {isAdmin
              ? 'Basic account information.'
              : 'You can change your username. Ask an administrator to change your email.'}
          </p>
        </div>
        <Pill variant={PillVariantEnum.INFO}>{user.role.replaceAll('_', ' ')}</Pill>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          label="Username"
          value={values.username}
          onChange={(e) => setValues((s) => ({ ...s, username: e.target.value }))}
        />
        <Input
          label="Email"
          type="email"
          value={values.email}
          disabled={!isAdmin}
          onChange={(e) => setValues((s) => ({ ...s, email: e.target.value }))}
        />
        {needsPassword && (
          <Input
            label="Current password (to confirm)"
            type="password"
            autoComplete="current-password"
            value={values.currentPassword}
            onChange={(e) => setValues((s) => ({ ...s, currentPassword: e.target.value }))}
          />
        )}
        <Input label="Role" value={user.role.replaceAll('_', ' ')} disabled />
        <Input label="Department" value={user.department?.replaceAll('_', ' ') ?? '—'} disabled />
      </div>

      <div className="grid gap-3 border-t border-line pt-3 text-xs text-ink-muted sm:grid-cols-3">
        <div>
          <p className="font-medium text-ink">Status</p>
          <p className="capitalize">{user.status.replaceAll('_', ' ')}</p>
        </div>
        <div>
          <p className="font-medium text-ink">Password last changed</p>
          <p className="tabular-nums">{user.passwordLastChangedAt ? formatDay(user.passwordLastChangedAt) : '—'}</p>
        </div>
        <div>
          <p className="font-medium text-ink">Member since</p>
          <p className="tabular-nums">{formatDay(user.createdAt)}</p>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="button" variant={ButtonVariantEnum.PRIMARY} onClick={submit} loading={busy} disabled={!canSubmit}>
          Save changes
        </Button>
      </div>
    </section>
  );
}

function SecurityCard() {
  const { user } = useAuth();
  const [values, setValues] = useState({ current: '', next: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const { minLength } = usePasswordPolicy();

  if (!user) return null;

  const context = { username: user.username, email: user.email, firstName: user.firstName, lastName: user.lastName };

  const submit = async () => {
    if (!values.current) {
      toast.error('Enter your current password');
      return;
    }
    if (!isValidPassword(values.next, minLength, context)) {
      toast.error('New password does not meet the rules');
      return;
    }
    if (values.next !== values.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    setBusy(true);
    const result = await toastPromise(authService.changePassword(values.current, values.next), {
      loading: 'Updating password…',
      success: 'Password updated — other devices have been signed out',
      error: "Couldn't update — retry",
    });
    setBusy(false);
    // On failure keep the form filled so the user can correct it.
    if (result.ok) setValues({ current: '', next: '', confirm: '' });
  };

  return (
    <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface-raised p-5">
      <header>
        <h2 className="text-sm font-semibold text-ink">Change password</h2>
        <p className="text-xs text-ink-muted">
          Choose a password that meets every rule below. Changing it signs you out on every other device.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          label="Current password"
          type="password"
          autoComplete="current-password"
          value={values.current}
          onChange={(e) => setValues((s) => ({ ...s, current: e.target.value }))}
        />
        <span />
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          value={values.next}
          onChange={(e) => setValues((s) => ({ ...s, next: e.target.value }))}
        />
        <Input
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          value={values.confirm}
          onChange={(e) => setValues((s) => ({ ...s, confirm: e.target.value }))}
        />
        <div className="flex flex-col gap-3 sm:col-span-2">
          <PasswordMatch password={values.next} confirm={values.confirm} />
          <PasswordChecklist value={values.next} context={context} />
        </div>
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          variant={ButtonVariantEnum.PRIMARY}
          loading={busy}
          onClick={submit}
          disabled={!values.current || !values.next || !values.confirm}
        >
          Update password
        </Button>
      </div>
    </section>
  );
}

function PreferencesCard() {
  const alerts = usePopUpAlerts();
  const idPrefix = useId();

  const toggle = ({ key, label }: (typeof POP_UP_ROWS)[number]) => {
    const on = !alerts[key];
    savePopUpAlerts({ ...alerts, [key]: on });
    toast.success(`${label} pop-ups turned ${on ? 'on' : 'off'}`);
  };

  return (
    <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface-raised p-5">
      <header>
        <h2 className="text-sm font-semibold text-ink">Pop-up alerts</h2>
        <p className="text-xs text-ink-muted">
          Choose which alerts pop up on screen. Everything still appears in the bell and the While you were away panel.
          Critical alerts always pop up.
        </p>
      </header>

      <ul className="flex flex-col divide-y divide-line rounded-md border border-line">
        {POP_UP_ROWS.map((row) => {
          const on = alerts[row.key];
          return (
            <li key={row.key} className="flex items-center justify-between gap-3 px-4 py-3">
              <div>
                <p id={`${idPrefix}-${row.key}`} className="text-sm font-medium text-ink">
                  {row.label}
                </p>
                <p id={`${idPrefix}-${row.key}-hint`} className="text-xs text-ink-muted">
                  {row.hint}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span aria-hidden className="w-6 text-right text-xs text-ink-muted">
                  {on ? 'On' : 'Off'}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  aria-labelledby={`${idPrefix}-${row.key}`}
                  aria-describedby={`${idPrefix}-${row.key}-hint`}
                  onClick={() => toggle(row)}
                  className={`inline-flex h-6 w-11 items-center rounded-full transition ${on ? 'bg-brand' : 'bg-line'}`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                      on ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
