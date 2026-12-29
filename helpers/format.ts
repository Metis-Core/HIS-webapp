const AMOUNT = new Intl.NumberFormat('en-US');

/** A bare amount with thousands separators, e.g. 12,000. */
export const formatAmount = (value: number | string) => AMOUNT.format(Number(value));

export const formatUGX = (value: number | string) => `UGX ${formatAmount(value)}`;

/** A price or charge line: 0 is a free service, not a missing price. */
export const formatFee = (value: number | string) => (Number(value) === 0 ? 'Free' : formatUGX(value));

/** 28 Dec 2026 */
export const formatDay = (value: string | Date) =>
  new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

/** 28 Dec, 19:04 — for same-year activity such as payments and queue events. */
export const formatDateTime = (value: string | Date) =>
  new Date(value).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

/** 28 Dec 2026, 19:04 — for records that may span years. */
export const formatTimestamp = (value: string | Date) =>
  new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

/** Today as yyyy-mm-dd in local time, for date inputs. */
export const todayInput = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
