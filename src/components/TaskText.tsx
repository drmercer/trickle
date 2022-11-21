import { classList } from '../utils/classlist';
import s from './TaskText.module.css';

type HtmlProps = React.DetailedHTMLProps<React.HTMLAttributes<HTMLSpanElement>, HTMLSpanElement>;

export interface TaskTextProps extends HtmlProps {
  lines?: 1 // TODO (someday if needed) support multiline clamping https://css-tricks.com/line-clampin/
}

export function TaskText({ lines, className = '', ...props }: TaskTextProps) {
  const cn = classList(
    s.text,
    lines === 1 && s.oneline,
    className,
  )
  return <span {...props} className={cn}>{props.children}</span>
}
