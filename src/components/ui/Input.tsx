import { InputHTMLAttributes } from 'react';
import s from './Input.module.css';
import { forwardRef } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  onFocusChange?: (isFocused: boolean) => void;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { onFocusChange, ...props },
  ref,
) {
  return (
    <input
      onFocus={onFocusChange && (() => onFocusChange(true))}
      onBlur={onFocusChange && (() => onFocusChange(false))}
      {...props}
      ref={ref}
      className={`${s.Input} ${props.className}`}
    >
      {props.children}
    </input>
  );
});
