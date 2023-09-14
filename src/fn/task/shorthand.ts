import { Project } from '../../types/project';
import { TasksStore } from '../../types/task';
import { parseUserDate, stringifyUserDateTime } from '../../utils/userdate';
import { findTruthy } from '../generic/array';
import { recordEntries } from '../generic/object';

export enum OptionKind {
  UrgentAt = 'urgent',
  InstanceOfProject = 'work',
}

export const OptionLabels: Readonly<Record<OptionKind, string>> = {
  [OptionKind.UrgentAt]: 'Urgent at...',
  [OptionKind.InstanceOfProject]: 'Do project...',
};

export function parsedOptionLabel(o: ParsedOption): string {
  const p = o.parsed;
  if (p) {
    if (p.kind === OptionKind.InstanceOfProject) {
      if (p.project) {
        return `Do project "${p.project.title}"`;
      } else {
        return 'What project are you going to do?';
      }
    } else if (p.kind === OptionKind.UrgentAt) {
      if (p.urgentAt) {
        return `Urgent at ${stringifyUserDateTime(p.urgentAt)}`;
      } else {
        return 'When is this activity urgent?';
      }
    } else {
      console.error('Unrecognized option kind!', p);
      return 'Unknown :(';
    }
  } else {
    return `??? "${o.keyword}"`;
  }
}

export interface ParsedOption {
  rawText: string;
  keyword: string;
  rest: string;
  valid: boolean;
  parsed?:
    | { kind: OptionKind.UrgentAt; urgentAt?: number }
    | { kind: OptionKind.InstanceOfProject; project?: Project };
}

function matchText<K>(
  text: string,
  labels: [kind: K, label: string][],
): K | undefined {
  const labelsList: [kind: K, label: string][] = labels.map(([kind, l]) => [
    kind,
    l.replace(/\W/g, '').toLocaleLowerCase(),
  ]);
  const lowerText = text.replace(/\s+/g, '').toLocaleLowerCase();

  if (!lowerText) {
    return undefined;
  }

  for (const [kind, label] of labelsList) {
    // exact match
    if (label === lowerText) {
      return kind;
    }
  }
  for (const [kind, label] of labelsList) {
    // prefix match
    if (label.startsWith(lowerText)) {
      return kind;
    }
  }
  for (const [kind, label] of labelsList) {
    // partial match
    if (label.includes(lowerText)) {
      return kind;
    }
  }
  return undefined;
}

function matchKeyword(keyword: string): OptionKind | undefined {
  return matchText(keyword, recordEntries(OptionLabels));
}

export function parseUserText(text: string, { projects }: TasksStore) {
  const [rawTaskText, ...rawOptions] = text.split(/(?: |^)!/);

  const parsedOptions: ParsedOption[] = [];
  for (const rawText of rawOptions) {
    const [, keyword = '', rest = ''] = rawText.match(/^\s*(\w+)\s*(.*)/) ?? [];
    if (!keyword) {
      continue;
    }
    const kind = keyword && matchKeyword(keyword);

    const deets = {
      rawText,
      keyword,
      rest,
    };
    if (kind === OptionKind.UrgentAt) {
      // urgent at
      const time = parseUserDate(rest)?.getTime();
      parsedOptions.push({
        ...deets,
        valid: !!time,
        parsed: {
          kind,
          urgentAt: time || undefined,
        },
      });
    } else if (kind === OptionKind.InstanceOfProject) {
      // instance of project
      const project = matchText(
        rest,
        projects.map((p) => [p, p.title]),
      );
      parsedOptions.push({
        ...deets,
        valid: !!project,
        parsed: {
          kind,
          project,
        },
      });
    } else {
      parsedOptions.push({
        ...deets,
        valid: false,
      });
    }
  }

  const urgentAt =
    findTruthy(
      parsedOptions,
      (o) => o.parsed?.kind === OptionKind.UrgentAt && o.parsed.urgentAt,
    ) || undefined;
  const instanceOfProject =
    findTruthy(
      parsedOptions,
      (o) =>
        o.parsed?.kind === OptionKind.InstanceOfProject && o.parsed.project,
    ) || undefined;
  const taskText =
    rawTaskText.trim() ||
    instanceOfProject?.title ||
    (urgentAt && `Something at ${stringifyUserDateTime(urgentAt, false)}`) ||
    undefined;
  const allValid = !!taskText && parsedOptions.every((o) => o.valid);

  return {
    taskText,
    parsedOptions,
    urgentAt,
    instanceOfProject,
    allValid,
  };
}
