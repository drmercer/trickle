import { HTMLAttributes } from 'react';
import s from './Card.module.css';
import { forwardRef } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  // nothing here
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { ...props },
  ref,
) {
  return (
    <div {...props} ref={ref} className={`${s.Card} ${props.className}`}>
      {props.children}
    </div>
  );
});
