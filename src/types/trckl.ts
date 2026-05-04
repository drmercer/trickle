import type { BrandedString } from '../utils/branded';

/**
 * 5/4/2026: I'm moving away from Convex to local-only using the Web FS API (or OPFS for browsers that don't support Web FS API).
 *
 * This is the format of the JSON file that's going to store the user's data.
 */
export interface TrickleJsonFile {
  connections: {
    [id: string]: {
      _creationTime: number;
      name: string;
      typeDetails:
        | {
            type: 'api';
            apiKey: string;
          }
        | {
            type: 'ical';
            url: string;
          };
    };
  };
  tasks: {
    [id: string]: {
      _creationTime: number;
      complete?: boolean;
      displayOrder?: number | null;
      text: string;
      urgent?: {
        at: number;
        appliedAt?: number;
      };
      doable?: {
        at: number;
        appliedAt?: number;
      };
      special?: null | {
        type: 'planning';
        project: RecordId<'projects'> | null;
      };
      parentId?: RecordId<'tasks'> | null;
      extensionId?: RecordId<'extensions'> | null;
      projectId?: RecordId<'projects'> | null;
      instanceOfProject?: RecordId<'projects'> | null;
    };
  };
  projects: {
    [id: string]: {
      _creationTime: number;
      title: string;
      parentProjectId: RecordId<'projects'> | null;
      archived: boolean;
    };
  };
  activities: {
    [id: string]: {
      _creationTime: number;
      type: string;
      timestamp: number;
      taskId?: RecordId<'tasks'> | null;
      description?: string;
      duration?: number;
    };
  };
  extensions: {
    [id: string]: {
      _creationTime: number;
      url: string;
      deviceId?: string;
      externalEventRules?: Array<{
        regex: string;
        output: string;
        projectId?: RecordId<'projects'> | null;
        priority: string;
      }>;
    };
  };
}

export const DefaultTrickleJsonFile: TrickleJsonFile = {
  connections: {},
  tasks: {},
  projects: {},
  activities: {},
  extensions: {},
};

export type JsonTableName = keyof TrickleJsonFile;

export type RecordId<T extends JsonTableName> =
  BrandedString<`${T & string}Id`>;

export type RecordFromFile<T extends JsonTableName> = NonNullable<
  TrickleJsonFile[T]
>[string] & { _id: RecordId<T> };

export type NewRecord<T extends JsonTableName> = Omit<
  RecordFromFile<T>,
  '_creationTime' | '_id'
>;

export type RecordPatch<T extends JsonTableName> = Pick<
  RecordFromFile<T>,
  '_id'
> &
  Partial<Omit<RecordFromFile<T>, '_creationTime'>>;

export function getRecords<T extends JsonTableName>(
  data: TrickleJsonFile,
  type: T,
): RecordFromFile<T>[] {
  return Object.entries(data[type]).map(([id, record]) => ({
    ...record,
    _id: id as RecordId<T>,
  })) as RecordFromFile<T>[];
}

export function newRecordId<T extends JsonTableName>(): RecordId<T> {
  const bytes = new Uint8Array(9);
  crypto.getRandomValues(bytes);
  const id = btoa(String.fromCharCode(...bytes));
  return id as RecordId<T>;
}

export function addRecord<T extends JsonTableName>(
  data: TrickleJsonFile,
  type: T,
  record: NewRecord<T>,
): TrickleJsonFile {
  const id = newRecordId<T>();
  return {
    ...data,
    [type]: {
      ...data[type],
      [id]: {
        ...record,
        _creationTime: Date.now(),
      },
    },
  };
}

export function replaceRecord<T extends JsonTableName>(
  data: TrickleJsonFile,
  type: T,
  record: RecordFromFile<T>,
): TrickleJsonFile {
  return {
    ...data,
    [type]: {
      ...data[type],
      [record._id]: {
        ...record,
        _id: undefined,
      },
    },
  };
}

export function patchRecord<T extends JsonTableName>(
  data: TrickleJsonFile,
  type: T,
  patch: RecordPatch<T>,
): TrickleJsonFile {
  const existing = data[type][patch._id];
  if (!existing) {
    throw new Error(`No record with id ${patch._id} in type ${type as string}`);
  }
  return {
    ...data,
    [type]: {
      ...data[type],
      [patch._id]: {
        ...existing,
        ...patch,
        _id: undefined,
      },
    },
  };
}

export function deleteRecord<T extends JsonTableName>(
  data: TrickleJsonFile,
  type: T,
  id: RecordId<T>,
): TrickleJsonFile {
  const { [id]: _, ...rest } = data[type];
  return {
    ...data,
    [type]: rest,
  };
}
