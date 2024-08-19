import { NewProject, Project } from '../../src/types/project';
import { UserId } from '../../src/types/user';
import { Doc } from '../_generated/dataModel';

export function inflateProject(doc: Doc<'projects'>): Project {
  return doc;
}

export function deflateProject(p: Project, ownerId: UserId): Doc<'projects'> {
  return {
    ...p,
    ...deflateNewProject(p), // NewProject is a strict subset of Project, so this works
    ownerId,
  };
}

export function deflateNewProject(
  p: NewProject,
): Omit<Doc<'projects'>, '_id' | '_creationTime' | 'ownerId' | 'archived'> {
  return p;
}
