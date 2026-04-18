/**
 * 4/17/2026: I'm going to move from Convex to local-only using the Web FS API (or OPFS for browsers that don't support Web FS API).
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
      complete?: boolean;
      displayOrder: number | null;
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
        project: string | null;
      };
      parentId?: string | null;
      extensionId?: string | null;
      projectId?: string | null;
      instanceOfProject?: string | null;
    };
  };
  projects: {
    [id: string]: {
      title: string;
      parentProjectId: string | null;
      archived: boolean;
    };
  };
  activities: {
    [id: string]: {
      type: string;
      timestamp: number;
      taskId?: string;
      description?: string;
      duration?: number;
    };
  };
  extensions: {
    [id: string]: {
      url: string;
      deviceId?: string;
      externalEventRules?: Array<{
        regex: string;
        output: string;
        projectId?: string | null;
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

export type DocFromFile<T extends keyof TrickleJsonFile> =
  TrickleJsonFile[T][string] & { _id: string };
