import { ButtonHTMLAttributes } from 'react';
import s from './Button.module.css';
import { forwardRef } from 'react';
import { classList } from '../../fn/classlist';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  compact?: boolean;
  invert?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button({ compact = false, invert = false, ...props }, ref) {
    return (
      <button
        {...props}
        ref={ref}
        className={classList(
          s.Button,
          props.className,
          compact && s.compact,
          invert && s.invert,
        )}
      >
        {props.children}
      </button>
    );
  },
);
