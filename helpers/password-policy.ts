export const DEFAULT_PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

/** Who the password is for; used to refuse passwords built from their own details. */
export interface IPasswordContext {
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
}

export interface IPasswordRule {
  label: string;
  test: (value: string) => boolean;
}

const KEYBOARD_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1234567890'];
const SEQUENCE_LENGTH = 4;
const MIN_DETAIL_LENGTH = 3;

const isStep = (a: string, b: string, step: 1 | -1) => {
  const sameKind = (/[a-z]/.test(a) && /[a-z]/.test(b)) || (/\d/.test(a) && /\d/.test(b));
  return sameKind && b.charCodeAt(0) - a.charCodeAt(0) === step;
};

const hasSequence = (value: string) => {
  const text = value.toLowerCase();
  for (let i = 0; i + SEQUENCE_LENGTH <= text.length; i++) {
    const run = text.slice(i, i + SEQUENCE_LENGTH);
    const chars = [...run];
    const stepsUp = chars.slice(1).every((c, k) => isStep(chars[k], c, 1));
    const stepsDown = chars.slice(1).every((c, k) => isStep(chars[k], c, -1));
    const onKeyboard = KEYBOARD_ROWS.some((row) => row.includes(run) || [...row].reverse().join('').includes(run));
    if (stepsUp || stepsDown || onKeyboard) return true;
  }
  return false;
};

/** The lower-case parts of the person's details that are long enough to count. */
export const passwordContextParts = (context?: IPasswordContext): string[] => {
  if (!context) return [];
  const parts = [context.username, context.email?.split('@')[0], context.firstName, context.lastName];
  return parts.map((part) => part?.trim().toLowerCase() ?? '').filter((part) => part.length >= MIN_DETAIL_LENGTH);
};

export const passwordRules = (minLength: number, context?: IPasswordContext): IPasswordRule[] => {
  const rules: IPasswordRule[] = [
    { label: `At least ${minLength} characters`, test: (v) => v.length >= minLength },
    { label: 'An upper-case letter', test: (v) => /[A-Z]/.test(v) },
    { label: 'A lower-case letter', test: (v) => /[a-z]/.test(v) },
    { label: 'A number', test: (v) => /[0-9]/.test(v) },
    { label: 'A symbol or space', test: (v) => /[^A-Za-z0-9]/.test(v) },
    { label: 'No run of 3 or more identical characters', test: (v) => !/(.)\1\1/.test(v) },
    { label: 'No sequence like abcd, 4321 or qwerty', test: (v) => !hasSequence(v) },
  ];
  const parts = passwordContextParts(context);
  if (parts.length > 0) {
    rules.push({
      label: "Doesn't contain your username, email or name",
      test: (v) => {
        const lower = v.toLowerCase();
        return !parts.some((part) => lower.includes(part));
      },
    });
  }
  return rules;
};

export const isValidPassword = (value: string, minLength: number, context?: IPasswordContext) =>
  value.length <= PASSWORD_MAX_LENGTH && passwordRules(minLength, context).every((rule) => rule.test(value));
