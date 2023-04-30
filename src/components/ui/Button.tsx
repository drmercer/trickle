import { ButtonHTMLAttributes } from "react";
import s from './Button.module.css';
import { forwardRef } from "react";
import { classList } from "../../fn/classlist";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  compact?: boolean
}

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonProps
  >(function Button({ compact, ...props }, ref) {
  return <button
    {...props}
    ref={ref}
    className={classList(
      s.Button,
      props.className,
      compact && s.compact,
    )}
  >
    {props.children}
  </button>
})
