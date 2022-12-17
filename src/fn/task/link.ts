export function taskLink(taskText: string): [text: string, link: string | undefined] {
  let link: string | undefined;
  const text = taskText
    .replace(/https?:\/\/\S+/, (url) => {
      link = url;
      return ' ';
    })
    .trim()
  return [text, link];
}
