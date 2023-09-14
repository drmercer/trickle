import type React from 'react';
import { classList } from '../../fn/classlist';
import s from './EmojiButton.module.css';

type HtmlProps = React.DetailedHTMLProps<
  React.HTMLAttributes<HTMLAnchorElement>,
  HTMLAnchorElement
>;

export interface EmojiButtonProps extends HtmlProps {
  disabled?: boolean;
  tint?: boolean;
  children: string;
}

export function EmojiButton({
  children,
  disabled,
  tint = true,
  ...rest
}: EmojiButtonProps) {
  return (
    <a
      role="button"
      tabIndex={0}
      {...rest}
      className={classList(s.button, disabled && s.disabled, tint && s.tint)}
    >
      {children}
    </a>
  );
}
