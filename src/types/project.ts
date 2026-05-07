import { newRecordId, type RecordId } from './trckl';

// NOTE: because this is a types file, it should not have any non-types dependency on Convex, etc.

export type ProjectId = RecordId<'projects'>;

export function newProjectId(): ProjectId {
  return newRecordId<'projects'>();
}

export interface Project {
  readonly _id: ProjectId;
  readonly _creationTime: number;
  readonly title: string;
  readonly parentProjectId: ProjectId | null;
  readonly archived: boolean;
}

export type NewProject = Omit<Project, 'id' | '_creationTime' | 'archived'>;
