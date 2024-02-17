import { HTMLAttributes } from 'react';
import s from './Card.module.css';
import { forwardRef } from 'react';
import SlCard from '@shoelace-style/shoelace/dist/react/card/index';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  // nothing here
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { ...props },
  ref,
) {
  return (
    <div {...props} ref={ref} className={`${s.Card} ${props.className}`}>
      <SlCard>{props.children}</SlCard>
    </div>
  );
});
