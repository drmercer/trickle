type HtmlProps = React.DetailedHTMLProps<
  React.HTMLAttributes<HTMLSpanElement>,
  HTMLSpanElement
>;

export interface TaskTextProps extends HtmlProps {
  className?: string;
  // TODO (someday if needed) support multiline clamping https://css-tricks.com/line-clampin/
}

export function TaskText({ className = '', ...props }: TaskTextProps) {
  return (
    <span {...props} className={className}>
      {props.children}
    </span>
  );
}
