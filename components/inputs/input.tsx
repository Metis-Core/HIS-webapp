'use client';
import type { IInputProps } from '@/interfaces';
import InputField from './input-field';
import PasswordInput from './password-input';

/** A password box (`type="password"`) always gets the show/hide eye. */
export default function Input(props: IInputProps) {
  return props.type === 'password' ? <PasswordInput {...props} /> : <InputField {...props} />;
}
