import { ButtonHTMLAttributes } from "react";
import s from './Button.module.css';
import { forwardRef } from "react";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  // nothing here yet
}

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonProps
>(function Button(props, ref) {
  return <button
    {...props}
    ref={ref}
    className={`${s.Button} ${props.className}`}
  >
    {props.children}
  </button>
})
