import type { NewProject, Project } from '../../src/types/project';
import type { UserId } from '../../src/types/user';
import { niceIdFromConvexId, niceIdToConvexId } from '../../src/utils/convex';
import type { Doc } from '../_generated/dataModel';

export function inflateProject(doc: Doc<'projects'>): Project {
  return {
    id: niceIdFromConvexId(doc._id),
    _creationTime: doc._creationTime,
    parentProjectId: doc.parentProjectId
      ? niceIdFromConvexId(doc.parentProjectId)
      : null,
    title: doc.title,
    archived: doc.archived,
  };
}

export function deflateProject(p: Project, ownerId: UserId): Doc<'projects'> {
  return {
    ...deflateNewProject(p), // NewProject is a strict subset of Project, so this works
    _creationTime: p._creationTime,
    ownerId,
    _id: niceIdToConvexId('projects', p.id),
    archived: p.archived,
  };
}

export function deflateNewProject(
  p: NewProject,
): Omit<Doc<'projects'>, '_id' | '_creationTime' | 'ownerId' | 'archived'> {
  return {
    title: p.title,
    parentProjectId: p.parentProjectId
      ? niceIdToConvexId<'projects'>('projects', p.parentProjectId)
      : null,
  };
}
