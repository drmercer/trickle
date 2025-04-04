import { classList } from '../fn/classlist';
import s from './TaskText.module.css';

type HtmlProps = React.DetailedHTMLProps<
  React.HTMLAttributes<HTMLSpanElement>,
  HTMLSpanElement
>;

export interface TaskTextProps extends HtmlProps {
  className?: string;
  // TODO (someday if needed) support multiline clamping https://css-tricks.com/line-clampin/
}

export function TaskText({ className = '', ...props }: TaskTextProps) {
  const cn = classList(s.text, className);
  return (
    <span {...props} className={cn}>
      {props.children}
    </span>
  );
}
