import { InputHTMLAttributes } from "react";
import s from './Input.module.css';
import { forwardRef } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  // nothing here yet
}

export const Input = forwardRef<
  HTMLInputElement,
  InputProps
>(function Input(props, ref) {
  return <input
    {...props}
    ref={ref}
    className={`${s.Input} ${props.className}`}
  >
    {props.children}
  </input>
})
