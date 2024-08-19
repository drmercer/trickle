import s from './Input.module.css';
import { SlInput, SlInputElement } from '../../deps/shoelace';
import { ComponentProps, ReactNode, forwardRef } from 'react';

export interface InputProps extends ComponentProps<typeof SlInput> {
  onFocusChange?: (isFocused: boolean) => void;
  children?: ReactNode;
  className?: string;
  value?: string;
  onInputText?: (newValue: string) => void;
  disableAutofill?: boolean;
  enterKeyHint?: HTMLInputElement['enterKeyHint'];
  filled?: boolean;
  placeholder?: string;
}

export const Input = forwardRef<SlInputElement, InputProps>(function Input(
  {
    onFocusChange,
    onInputText,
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
      onSlInput={(e) => onInputText?.((e.target as any).value)}
      onKeyDown={onKeyDown}
      className={`${s.Input} ${props.className}`}
    >
      {props.children}
    </SlInput>
  );
});
