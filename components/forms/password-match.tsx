import { FaCheckCircle, FaRegCircle } from 'react-icons/fa';

/** Live check under a "Confirm new password" box; stays quiet until something is typed there. */
export default function PasswordMatch({ password, confirm }: { password: string; confirm: string }) {
  if (!confirm) return null;
  const match = password === confirm;
  return (
    <p role="status" className={`flex items-center gap-2 text-xs ${match ? 'text-normal' : 'text-ink-muted'}`}>
      {match ? <FaCheckCircle aria-hidden /> : <FaRegCircle aria-hidden />}
      {match ? 'Passwords match' : "Passwords don't match yet"}
    </p>
  );
}
