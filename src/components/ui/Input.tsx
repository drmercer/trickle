import {
  type InputHTMLAttributes,
  type KeyboardEventHandler,
  type ReactNode,
  forwardRef,
} from 'react';

export interface InputProps {
  onFocusChange?: (isFocused: boolean) => void;
  children?: ReactNode;
  className?: string;
  value?: string;
  onInput?: (newValue: string) => void;
  onKeyDown?: KeyboardEventHandler<HTMLInputElement>;
  disableAutofill?: boolean;
  enterKeyHint?: InputHTMLAttributes<HTMLInputElement>['enterKeyHint'];
  filled?: boolean;
  placeholder?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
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
    <input
      ref={ref}
      onFocus={onFocusChange && (() => onFocusChange(true))}
      onBlur={onFocusChange && (() => onFocusChange(false))}
      name={disableAutofill ? 'notaspecialfieldplsignoreme' : undefined}
      autoComplete={disableAutofill ? 'off' : undefined}
      enterKeyHint={enterKeyHint}
      onInput={(e) => onInput?.((e.target as HTMLInputElement).value)}
      onKeyDown={onKeyDown}
      className={props.className}
      placeholder={props.placeholder}
      value={props.value}
    >
      {props.children}
    </input>
  );
});
