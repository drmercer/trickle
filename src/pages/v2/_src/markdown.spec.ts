import { describe, expect, it } from 'vitest';
import {
  parseRawTasks,
  stringifyRawTask,
  updateRawTasksInMarkdown,
} from './markdown';

const content1 = `
- [ ] Task 1 ^id1
- [x] Task 2 ^id2
- [ ] Task 3 ^id3
- [ ] Task without ID
- [X] Another task without ID
- [] task without space accidentally
`;

describe('parseRawTasks', () => {
  it('should parse a variety of tasks', () => {
    const tasks = parseRawTasks(content1);
    expect(tasks).toEqual([
      {
        lineNumber: 1,
        indentAndBullet: '- ',
        mark: ' ',
        text: 'Task 1',
        id: 'id1',
      },
      {
        lineNumber: 2,
        indentAndBullet: '- ',
        mark: 'x',
        text: 'Task 2',
        id: 'id2',
      },
      {
        lineNumber: 3,
        indentAndBullet: '- ',
        mark: ' ',
        text: 'Task 3',
        id: 'id3',
      },
      {
        lineNumber: 4,
        indentAndBullet: '- ',
        mark: ' ',
        text: 'Task without ID',
        id: undefined,
      },
      {
        lineNumber: 5,
        indentAndBullet: '- ',
        mark: 'X',
        text: 'Another task without ID',
        id: undefined,
      },
      {
        lineNumber: 6,
        indentAndBullet: '- ',
        mark: '',
        text: 'task without space accidentally',
        id: undefined,
      },
    ]);
  });
});

describe('stringifyRawTask', () => {
  it('should stringify a RawTask correctly', () => {
    const task = {
      lineNumber: 1,
      indentAndBullet: '- ',
      mark: 'x',
      text: 'Task 2',
      id: 'id2',
    };
    const result = stringifyRawTask(task);
    expect(result).toBe('- [x] Task 2 ^id2');
  });

  it('should handle tasks without IDs', () => {
    const task = {
      lineNumber: 4,
      indentAndBullet: '- ',
      mark: ' ',
      text: 'Task without ID',
      id: undefined,
    };
    const result = stringifyRawTask(task);
    expect(result).toBe('- [ ] Task without ID');
  });

  it('should round trip parse and stringify', () => {
    const tasks = parseRawTasks(content1.trim());
    for (const task of tasks) {
      const str = stringifyRawTask(task);
      const parsedAgain = parseRawTasks(str);
      const taskAtLine0 = { ...task, lineNumber: 0 }; // Adjust line number for single-line input
      expect(parsedAgain).toEqual([taskAtLine0]);
    }
  });
});

describe('updateRawTasksInMarkdown', () => {
  it('should update tasks in markdown content', () => {
    const originalContent = `
- [ ] Task 1 ^id1
- [x] Task 2 ^id2
- [ ] Task 3 ^id3
`;
    const updatedTasks = [
      {
        lineNumber: 0,
        indentAndBullet: '- ',
        mark: 'x',
        text: 'Task 1',
        id: 'id1',
      },
      {
        lineNumber: 1,
        indentAndBullet: '- ',
        mark: ' ',
        text: 'Task 2',
        id: 'id2',
      },
      {
        lineNumber: 2,
        indentAndBullet: '- ',
        mark: 'x',
        text: 'Task 3',
        id: 'id3',
      },
    ];
    const updatedContent = updateRawTasksInMarkdown(
      originalContent.trim(),
      updatedTasks,
    );
    expect(updatedContent).toBe(
      `
- [x] Task 1 ^id1
- [ ] Task 2 ^id2
- [x] Task 3 ^id3
`.trim(),
    );
  });
});
