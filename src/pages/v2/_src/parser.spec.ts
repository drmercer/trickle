import { describe, expect, it } from 'vitest';
import { parseMarkdownTasks, formatMarkdown } from './parser';

describe('parseMarkdownTasks', () => {
  it('should parse tasks with unique IDs', () => {
    const content = `
- [ ] Task 1 ^id1
- [x] Task 2 ^id2
- [ ] Task 3 ^id3
    `;
    const tasks = parseMarkdownTasks(content);
    expect(tasks).toEqual([
      { text: 'Task 1', completed: false, id: 'id1' },
      { text: 'Task 2', completed: true, id: 'id2' },
      { text: 'Task 3', completed: false, id: 'id3' },
    ]);
  });

  it('should ignore tasks without IDs', () => {
    const content = `
- [ ] Task without ID
- [x] Another task without ID
    `;
    const tasks = parseMarkdownTasks(content);
    expect(tasks).toEqual([]);
  });
});

describe('formatMarkdown', () => {
  it('should preserve existing IDs and generate new ones for tasks without IDs', () => {
    const content = `
Some non-task content first

- [ ] Task 1 ^id1
- [ ] Task 2
- [x] Task 3 ^id3

Some following non-task content

- [x] Another task
    `;
    const state = {};
    const formatted = formatMarkdown(content, state);

    // parse the formatted markdown to get the new IDs
    const tasks = parseMarkdownTasks(formatted);

    expect(formatted).toBe(`
Some non-task content first

- [ ] Task 1 ^id1
- [ ] Task 2 ^${tasks[1].id}
- [x] Task 3 ^id3

Some following non-task content

- [x] Another task ^${tasks[3].id}
    `);
  });
});
