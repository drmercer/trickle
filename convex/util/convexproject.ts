import type { NewProject, Project } from '../../src/types/project';
import type { UserId } from '../../src/types/user';
import type { Doc } from '../_generated/dataModel';

export function inflateProject(doc: Doc<'projects'>): Project {
  return {
    _id: doc._id,
    _creationTime: doc._creationTime,
    parentProjectId: doc.parentProjectId,
    title: doc.title,
    archived: doc.archived,
  };
}

export function deflateProject(p: Project, ownerId: UserId): Doc<'projects'> {
  return {
    ...deflateNewProject(p), // NewProject is a strict subset of Project, so this works
    _creationTime: p._creationTime,
    ownerId,
    _id: p._id,
    archived: p.archived,
  };
}

export function deflateNewProject(
  p: NewProject,
): Omit<Doc<'projects'>, '_id' | '_creationTime' | 'ownerId' | 'archived'> {
  return {
    title: p.title,
    parentProjectId: p.parentProjectId,
  };
}
