'use client';

import { useFormikContext } from 'formik';
import { FaCheckCircle, FaInfoCircle, FaRegCircle } from 'react-icons/fa';
import { passwordRules, type IPasswordContext } from '@/helpers/password-policy';
import { usePasswordPolicy } from '@/hooks';

type ContextFields = { [K in keyof IPasswordContext]?: string };

interface IFormPasswordChecklistProps {
  name: string;
  /** Names of the form's own fields that hold the person's details. */
  contextFields?: ContextFields;
  /** Details known outside the form; the form's fields win when they have text. */
  context?: IPasswordContext;
}

export function FormPasswordChecklist({ name, contextFields, context }: IFormPasswordChecklistProps) {
  const { values } = useFormikContext<Record<string, unknown>>();
  const fromForm: IPasswordContext = {};
  for (const [key, field] of Object.entries(contextFields ?? {}) as [keyof IPasswordContext, string][]) {
    const typed = values[field];
    if (typeof typed === 'string' && typed.trim()) fromForm[key] = typed;
  }
  const value = values[name];
  return <PasswordChecklist value={typeof value === 'string' ? value : ''} context={{ ...context, ...fromForm }} />;
}

export default function PasswordChecklist({ value, context }: { value: string; context?: IPasswordContext }) {
  const { minLength } = usePasswordPolicy();
  const rules = passwordRules(minLength, context);
  const results = rules.map((rule) => ({ label: rule.label, met: value.length > 0 && rule.test(value) }));
  const metCount = results.filter((r) => r.met).length;

  return (
    <div className="flex flex-col gap-1.5">
      <p role="status" className="sr-only">
        {`${metCount} of ${rules.length} password rules met`}
      </p>
      <ul className="flex flex-col gap-1 text-xs" aria-label="Password rules">
        {results.map(({ label, met }) => (
          <li key={label} className={`flex items-center gap-2 ${met ? 'text-normal' : 'text-ink-muted'}`}>
            {met ? <FaCheckCircle aria-hidden /> : <FaRegCircle aria-hidden />}
            <span>
              <span className="sr-only">{met ? 'Met: ' : 'Not met yet: '}</span>
              {label}
            </span>
          </li>
        ))}
      </ul>
      <p className="flex items-center gap-2 text-xs text-ink-muted">
        <FaInfoCircle aria-hidden className="shrink-0" />
        We also refuse common passwords and ones found in data breaches.
      </p>
    </div>
  );
}
