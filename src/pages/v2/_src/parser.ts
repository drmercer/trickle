import {
  parseRawTasks,
  updateRawTasksInMarkdown,
  type RawTask,
} from './markdown';
import { newV2TaskId, type V2Task } from './types';

/**
 * Parses tasks from the given markdown content.
 */
export function parseMarkdownTasks(content: string): V2Task[] {
  const tasks: V2Task[] = [];

  const rawTasks = parseRawTasks(content);

  for (const t of rawTasks) {
    if (t.id) {
      tasks.push({
        text: t.text,
        completed: t.mark?.toLowerCase() === 'x',
        id: t.id,
      });
    }
  }

  return tasks;
}

export interface MarkdownFormatterState {
  // Add any state you want to maintain across formatting calls here
  // TODO track known task IDs so we can repair accidentally-edited IDs
}

/**
 * Formats the given markdown content by ensuring that each task has a unique ID.
 *
 * If a task already has an ID, it is preserved; otherwise, a new unique ID is generated for it.
 */
export function formatMarkdown(
  md: string,
  state: MarkdownFormatterState,
): string {
  const formatted = _formatMarkdown(md, state);

  // sanity check: format again and ensure the result is the same
  const formattedAgain = _formatMarkdown(formatted, state);
  if (formatted !== formattedAgain) {
    console.error('Formatting is not idempotent', {
      original: md,
      formatted,
      formattedAgain,
    });
    throw new Error(
      'Formatting is not idempotent. The formatted content changed on a second pass.',
    );
  }

  return formatted;
}

function _formatMarkdown(md: string, _state: MarkdownFormatterState): string {
  const rawTasks = parseRawTasks(md);

  const updates: RawTask[] = [];

  for (const task of rawTasks) {
    if (!task.id) {
      // If the task doesn't have an ID, generate a new one
      task.id = newV2TaskId();
      updates.push(task);
    }
  }

  if (updates.length > 0) {
    return updateRawTasksInMarkdown(md, updates);
  } else {
    return md;
  }
}
