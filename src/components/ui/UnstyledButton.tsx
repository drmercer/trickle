import { forwardRef } from 'react';

export const UnstyledButton = forwardRef<
  HTMLButtonElement,
  React.DetailedHTMLProps<
    React.HTMLAttributes<HTMLButtonElement>,
    HTMLButtonElement
  >
>(function UnstyledButton(props, ref) {
  return (
    <button {...props} className={`${props.className}`} ref={ref}>
      {props.children}
    </button>
  );
});
