import { forwardRef } from 'react';
import s from './UnstyledButton.module.css';

export const UnstyledButton = forwardRef<
  HTMLButtonElement,
  React.DetailedHTMLProps<
    React.HTMLAttributes<HTMLButtonElement>,
    HTMLButtonElement
  >
>(function UnstyledButton(props, ref) {
  return (
    <button
      {...props}
      className={`${s.UnstyledButton} ${props.className}`}
      ref={ref}
    >
      {props.children}
    </button>
  );
});
