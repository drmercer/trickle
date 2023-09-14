/**
 * Based on taskLink() in Trickle source, but string.replace() is not available :(
 * The regex syntax is also more limited :cry: - e.g. `?` is not supported
 */
export function stripLink(task: string) {
  const res = /https:\/\/\S+/.exec(task);
  if (res) {
    return (
      task.substring(0, res.index).trim() +
      ' ' +
      task.substring(res.index + res[0].length)
    );
  } else {
    return task;
  }
}
