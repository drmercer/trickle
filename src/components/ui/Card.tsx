import { ReactNode } from 'react';
import s from './Card.module.css';
import { forwardRef } from 'react';
import { SlCard, SlCardElement } from '../../deps/shoelace';
import { classList } from '../../fn/classlist';

export interface CardProps {
  className?: string;
  children?: ReactNode;
}

export const Card = forwardRef<SlCardElement, CardProps>(function Card(
  { ...props },
  ref,
) {
  return (
    <SlCard {...props} ref={ref} className={classList(s.Card, props.className)}>
      {props.children}
    </SlCard>
  );
});
