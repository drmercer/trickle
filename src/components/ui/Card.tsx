import { HTMLAttributes } from 'react';
import s from './Card.module.css';
import { forwardRef } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  maxWidth?: number | null;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { maxWidth = 500, ...props },
  ref,
) {
  return (
    <div
      {...props}
      ref={ref}
      style={maxWidth ? { maxWidth } : undefined}
      className={`${s.Card} ${props.className}`}
    >
      {props.children}
    </div>
  );
});
