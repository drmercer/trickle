export function taskLink(
  taskText: string,
): [text: string, link: string | undefined] {
  let link: string | undefined;
  const text = taskText
    .replace(/https?:\/\/\S+/, (url) => {
      link = url;
      return ' ';
    })
    .trim();
  return [text, link];
}

/**
 * NOTE: do not use in Bangle - use stripLink from bangle/fn/task instead
 */
export function stripLink(taskText: string): string {
  return taskLink(taskText)[0];
}
