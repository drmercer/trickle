export interface RawTask {
  lineNumber: number;
  indentAndBullet: string;
  mark: string;
  text: string;
  id: string | undefined;
}

// Match markdown checkboxes: - [ ] or - [x] or * [ ] or * [x]
const checkboxRegex =
  /^(?<indentAndBullet>\s*[-*]\s*)\[(?<mark>[ xX]?)\]\s*(?<text>.*?)(?:\^(?<id>\w*))?$/;

/**
 * Parses tasks from the given markdown content, including tasks that are not fully formed (e.g., missing an ID).
 */
export function parseRawTasks(content: string): RawTask[] {
  const lines = content.split('\n');
  const tasks: RawTask[] = [];

  for (const [lineNumber, line] of lines.entries()) {
    const match = line.match(checkboxRegex);
    if (match) {
      tasks.push({
        lineNumber,
        indentAndBullet: match.groups?.indentAndBullet || '',
        mark: match.groups?.mark || '',
        text: match.groups?.text?.trim() || '',
        id: match.groups?.id?.trim() || undefined,
      });
    }
  }

  return tasks;
}

export function stringifyRawTask(task: RawTask): string {
  const idPart = task.id ? ` ^${task.id}` : '';
  return `${task.indentAndBullet}[${task.mark}] ${task.text}${idPart}`;
}

function replaceLines(
  content: string,
  linesToReplace: { lineNumber: number; newLine: string }[],
): string {
  const lines = content.split('\n');
  for (const { lineNumber, newLine } of linesToReplace) {
    lines[lineNumber] = newLine;
  }
  return lines.join('\n');
}

/**
 * Updates raw markdown tasks by line number.
 */
export function updateRawTasksInMarkdown(
  content: string,
  updatedTasks: RawTask[],
): string {
  const linesToReplace = updatedTasks.map((task) => ({
    lineNumber: task.lineNumber,
    newLine: stringifyRawTask(task),
  }));

  return replaceLines(content, linesToReplace);
}
