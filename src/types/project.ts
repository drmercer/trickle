import { type Id, tempId, isTempId as isTempConvexId } from '../types/convexid';

// NOTE: because this is a types file, it should not have any non-types dependency on Convex, etc.
// (Violating this might break the Bangle app.)

export type ProjectId = Id<'projects'>;

export function newTempProjectId(): ProjectId {
  return tempId('projects') as ProjectId;
}

export function isTempId(id: ProjectId) {
  return isTempConvexId('projects', id);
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
