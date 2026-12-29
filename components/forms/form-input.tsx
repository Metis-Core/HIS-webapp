'use client';

import { useField } from 'formik';
import type { IInputProps } from '@/interfaces';
import { Input, PasswordInput } from '@/components';

type IFormInputProps = Omit<IInputProps, 'error'> & { name: string };

export default function FormInput({ name, ...props }: IFormInputProps) {
  const [field, meta] = useField(name);

  const error = meta.touched && meta.error ? meta.error : undefined;

  if (props.type === 'password') return <PasswordInput {...field} {...props} error={error} />;
  return <Input {...field} {...props} error={error} />;
}
