import s from './Input.module.css';
import { SlInput, SlInputElement } from '../../deps/shoelace';
import { KeyboardEventHandler, ReactNode, forwardRef } from 'react';

export interface InputProps {
  onFocusChange?: (isFocused: boolean) => void;
  children?: ReactNode;
  className?: string;
  value?: string;
  onInput?: (newValue: string) => void;
  onKeyDown?: KeyboardEventHandler<SlInputElement>;
  disableAutofill?: boolean;
  enterKeyHint?: HTMLInputElement['enterKeyHint'];
  filled?: boolean;
  placeholder?: string;
}

export const Input = forwardRef<SlInputElement, InputProps>(function Input(
  {
    onFocusChange,
    onInput,
    onKeyDown,
    enterKeyHint,
    disableAutofill,
    ...props
  }: InputProps,
  ref,
) {
  return (
    <SlInput
      ref={ref}
      onSlFocus={onFocusChange && (() => onFocusChange(true))}
      onSlBlur={onFocusChange && (() => onFocusChange(false))}
      {...props}
      // These two are intended to disable Brave for Android's password autofill bar
      name={disableAutofill ? 'notaspecialfieldplsignoreme' : undefined}
      autocomplete={disableAutofill ? 'off' : undefined}
      enterkeyhint={enterKeyHint as any}
      onSlInput={(e) => onInput?.((e.target as any).value)}
      onKeyDown={onKeyDown}
      className={`${s.Input} ${props.className}`}
    >
      {props.children}
    </SlInput>
  );
});
