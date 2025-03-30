import type { Project } from '../../types/project';
import { assertNever } from '../../utils/assert';
import { parseUserDate, stringifyUserDateTime } from '../../utils/userdate';
import { findTruthy } from '../generic/array';

export enum OptionKind {
  UrgentAt = 'urgent',
  InstanceOfProject = 'work',
  DoableAfter = 'doable',
}

export const OptionLabels: readonly [OptionKind, string][] = [
  // Add new options at the bottom, so we don't break user's workflows
  [OptionKind.UrgentAt, 'urgent'],
  [OptionKind.UrgentAt, 'at'],
  [OptionKind.InstanceOfProject, 'project'],
  [OptionKind.DoableAfter, 'doable'],
  [OptionKind.DoableAfter, 'snooze'],
  // Add new options HERE (at the bottom), so we don't break user's workflows
];

export const OptionSuggestions = [
  { kind: OptionKind.UrgentAt, text: '"!urgent" to set a due time' },
  {
    kind: OptionKind.InstanceOfProject,
    text: '"!project" to work on a project',
  },
  {
    kind: OptionKind.DoableAfter,
    text: '"!doable" to set a "do after" time',
  },
];

export function parsedOptionLabel(o: ParsedOption): string {
  const p: ParsedOptionValue | undefined = o.parsed;
  if (p) {
    switch (p.kind) {
      case OptionKind.InstanceOfProject:
        if (p.project) {
          return `Do project "${p.project.title}"`;
        } else {
          return 'What project are you going to do?';
        }
      case OptionKind.UrgentAt:
        if (p.urgentAt) {
          return `Urgent at ${stringifyUserDateTime(p.urgentAt)}`;
        } else {
          return 'When is this activity urgent?';
        }
      case OptionKind.DoableAfter:
        if (p.doableAfter) {
          return `Doable after ${stringifyUserDateTime(p.doableAfter)}`;
        } else {
          return 'When is this activity doable?';
        }
      default:
        console.error('Unrecognized option kind!', p);
        assertNever(p);
    }
  } else {
    return `??? "${o.keyword}"`;
  }
}

export type ParsedOptionValue =
  | { kind: OptionKind.UrgentAt; urgentAt?: number }
  | { kind: OptionKind.InstanceOfProject; project?: Project }
  | { kind: OptionKind.DoableAfter; doableAfter?: number };

export interface ParsedOption {
  rawText: string;
  keyword: string;
  rest: string;
  valid: boolean;
  parsed?: ParsedOptionValue;
}

function matchText<K>(
  text: string,
  labels: readonly [kind: K, label: string][],
): K | undefined {
  // the labels might be option labels (Trickle-defined), project labels (user-defined), etc. so we need to normalize them
  const labelsList: [kind: K, label: string][] = labels.map(([kind, l]) => [
    kind,
    l.replace(/\W/g, '').toLocaleLowerCase(),
  ]);
  const lowerText = text.replace(/\s+/g, '').toLocaleLowerCase();

  if (!lowerText) {
    return undefined;
  }

  // We used to do an exact match and partial match as well, but now we just rely on prefixes and make sure not to add conflicting labels before existing labels.
  // This makes it so that shorthands keep the same behavior even when we add new options.
  for (const [kind, label] of labelsList) {
    // prefix match
    if (label.startsWith(lowerText)) {
      return kind;
    }
  }
  return undefined;
}

function matchKeyword(keyword: string): OptionKind | undefined {
  return matchText(keyword, OptionLabels);
}

export function parseUserText(
  text: string,
  { projects }: { projects: Project[] },
) {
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
    } else if (kind === OptionKind.DoableAfter) {
      // doable after
      const time = parseUserDate(rest)?.getTime();
      parsedOptions.push({
        ...deets,
        valid: !!time,
        parsed: {
          kind,
          doableAfter: time || undefined,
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
  const doableAfter =
    findTruthy(
      parsedOptions,
      (o) => o.parsed?.kind === OptionKind.DoableAfter && o.parsed.doableAfter,
    ) || undefined;
  const taskText =
    rawTaskText.trim() ||
    instanceOfProject?.title ||
    (urgentAt && `Something at ${stringifyUserDateTime(urgentAt, false)}`) ||
    undefined;
  const allValid = !!taskText && parsedOptions.every((o) => o.valid);

  const suggestions = OptionSuggestions.filter(
    (s) => !parsedOptions.find((o) => o.parsed?.kind == s.kind),
  );

  return {
    taskText,
    parsedOptions,
    suggestions,
    urgentAt,
    instanceOfProject,
    doableAfter,
    allValid,
  };
}
