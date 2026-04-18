import { describe, expect, it } from 'vitest';
import { newTempProjectId, type Project } from '../../types/project';
import { parseUserDate } from '../../utils/userdate';
import {
  OptionKind,
  OptionSuggestions,
  type ParsedOption,
  parseUserText,
} from './shorthand';
import { tempId } from '../../types/convexid';

const UrgentSuggestion = OptionSuggestions[0];
const ProjectSuggestion = OptionSuggestions[1];
const DoableSuggestion = OptionSuggestions[2];

describe('parseUserText', () => {
  it('should parse text without any options', () => {
    const result = parseUserText('Foo', { projects: [] });
    expect(result).toEqual({
      taskText: 'Foo',
      parsedOptions: [],
      suggestions: OptionSuggestions,
      urgentAt: undefined,
      doableAfter: undefined,
      instanceOfProject: undefined,
      allValid: true,
    });
  });

  it('should parse text with urgent time', () => {
    const urgentAt = parseUserDate('10am')?.getTime();
    if (!urgentAt) {
      throw new Error('Something went really wrong!');
    }

    const result = parseUserText('Foo !u 10am', { projects: [] });

    const expectedParsedOptions: ParsedOption[] = [
      {
        keyword: 'u',
        rawText: 'u 10am',
        rest: '10am',
        valid: true,
        parsed: {
          kind: OptionKind.UrgentAt,
          urgentAt,
        },
      },
    ];
    expect(result).toEqual({
      taskText: 'Foo',
      parsedOptions: expectedParsedOptions,
      suggestions: [ProjectSuggestion, DoableSuggestion],
      urgentAt: urgentAt,
      doableAfter: undefined,
      instanceOfProject: undefined,
      allValid: true,
    });
  });

  it('should parse text with project', () => {
    const projects: Project[] = [
      {
        _id: newTempProjectId(),
        _creationTime: 0,
        archived: false,
        parentProjectId: null,
        title: 'Bagels',
      },
    ];

    const result = parseUserText('Foo !p Bagel', { projects });

    const expectedParsedOptions: ParsedOption[] = [
      {
        keyword: 'p',
        rawText: 'p Bagel',
        rest: 'Bagel',
        valid: true,
        parsed: {
          kind: OptionKind.InstanceOfProject,
          project: projects[0],
        },
      },
    ];
    expect(result).toEqual({
      taskText: 'Foo',
      parsedOptions: expectedParsedOptions,
      suggestions: [UrgentSuggestion, DoableSuggestion],
      urgentAt: undefined,
      doableAfter: undefined,
      instanceOfProject: projects[0],
      allValid: true,
    });
  });

  it('should parse text with ONLY project', () => {
    const projects: Project[] = [
      {
        _id: newTempProjectId(),
        _creationTime: 0,
        archived: false,
        parentProjectId: null,
        title: 'Bagels',
      },
    ];

    const result = parseUserText('!p Bagel', { projects });

    const expectedParsedOptions: ParsedOption[] = [
      {
        keyword: 'p',
        rawText: 'p Bagel',
        rest: 'Bagel',
        valid: true,
        parsed: {
          kind: OptionKind.InstanceOfProject,
          project: projects[0],
        },
      },
    ];
    expect(result).toEqual({
      taskText: 'Bagels', // should use project title as task text
      parsedOptions: expectedParsedOptions,
      suggestions: [UrgentSuggestion, DoableSuggestion],
      urgentAt: undefined,
      doableAfter: undefined,
      instanceOfProject: projects[0],
      allValid: true,
    });
  });

  it('should parse text with both project and urgent time', () => {
    const urgentAt = parseUserDate('10am')?.getTime();
    if (!urgentAt) {
      throw new Error('Something went really wrong!');
    }
    const projects: Project[] = [
      {
        _id: newTempProjectId(),
        _creationTime: 0,
        archived: false,
        parentProjectId: null,
        title: 'Bagels',
      },
    ];

    const result = parseUserText('!p Bagel !u 10am', { projects });

    const expectedParsedOptions: ParsedOption[] = [
      {
        keyword: 'p',
        rawText: 'p Bagel',
        rest: 'Bagel',
        valid: true,
        parsed: {
          kind: OptionKind.InstanceOfProject,
          project: projects[0],
        },
      },
      {
        keyword: 'u',
        rawText: 'u 10am',
        rest: '10am',
        valid: true,
        parsed: {
          kind: OptionKind.UrgentAt,
          urgentAt,
        },
      },
    ];
    expect(result).toEqual({
      taskText: 'Bagels', // should use project title as task text
      parsedOptions: expectedParsedOptions,
      suggestions: [DoableSuggestion],
      urgentAt: urgentAt,
      doableAfter: undefined,
      instanceOfProject: projects[0],
      allValid: true,
    });
  });

  it('should parse text with doable time', () => {
    const doableAfter = parseUserDate('10am')?.getTime();
    if (!doableAfter) {
      throw new Error('Something went really wrong!');
    }

    const result = parseUserText('Foo !do 10am', { projects: [] });

    const expectedParsedOptions: ParsedOption[] = [
      {
        keyword: 'do',
        rawText: 'do 10am',
        rest: '10am',
        valid: true,
        parsed: {
          kind: OptionKind.DoableAfter,
          doableAfter,
        },
      },
    ];
    expect(result).toEqual({
      taskText: 'Foo',
      parsedOptions: expectedParsedOptions,
      suggestions: [UrgentSuggestion, ProjectSuggestion],
      urgentAt: undefined,
      doableAfter: doableAfter,
      instanceOfProject: undefined,
      allValid: true,
    });
  });
});
