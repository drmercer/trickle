import type { ReactNode } from 'react';
import { forwardRef } from 'react';
import { classList } from '../../fn/classlist';

export interface CardProps {
  className?: string;
  children?: ReactNode;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { ...props },
  ref,
) {
  return (
    <div {...props} ref={ref} className={classList('t-card', props.className)}>
      {props.children}
    </div>
  );
});
