import { type NiceId, tempNiceId } from '../utils/niceid';

// NOTE: because this is a types file, it should not have any non-types dependency on Convex, etc.
// (Violating this might break the Bangle app.)

export type ProjectId = NiceId<'projects'>;

export function randomTaskId(): ProjectId {
  return tempNiceId<'projects'>();
}

export function isTempId(id: ProjectId) {
  return String(id).endsWith('_temp');
}

export interface Project {
  readonly id: ProjectId;
  /**
   * @deprecated Avoid using, this comes from Convex. Only use when imitating Convex (e.g in optimistic updates)
   */
  readonly _creationTime: number;
  readonly title: string;
  readonly parentProjectId: ProjectId | null;
  readonly archived: boolean;
}

export type NewProject = Omit<Project, 'id' | '_creationTime' | 'archived'>;
