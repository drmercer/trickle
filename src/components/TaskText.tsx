type HtmlProps = React.DetailedHTMLProps<
  React.HTMLAttributes<HTMLSpanElement>,
  HTMLSpanElement
>;

export interface TaskTextProps extends HtmlProps {
  // TODO (someday if needed) support multiline clamping https://css-tricks.com/line-clampin/
}

export function TaskText(props: TaskTextProps) {
  return <span {...props}>{props.children}</span>;
}
