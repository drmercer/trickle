import type { V2Task } from './types';

export function parseMarkdownTasks(content: string): V2Task[] {
  const lines = content.split('\n');
  const tasks: V2Task[] = [];

  // Match markdown checkboxes: - [ ] or - [x] or * [ ] or * [x]
  const checkboxRegex = /^\s*[-*]\s*\[([ xX])\]\s*(.*)$/;

  for (const line of lines) {
    const match = line.match(checkboxRegex);
    if (match) {
      tasks.push({
        completed: match[1].toLowerCase() === 'x',
        text: match[2].trim(),
      });
    }
  }

  return tasks;
}
