import { forwardRef } from "react";

export const UnstyledButton = forwardRef<
  HTMLButtonElement,
  React.DetailedHTMLProps<React.HTMLAttributes<HTMLButtonElement>, HTMLButtonElement>
>(function UnstyledButton(props, ref) {
  return <button
    {...props}
    ref={ref}
    style={{
      background: 'none',
      border: 'none',
      color: 'inherit',
      font: 'inherit',
      padding: 0,
      cursor: 'pointer',
      textAlign: 'inherit',
      ...props.style,
    }}
  >
    {props.children}
  </button>
})
