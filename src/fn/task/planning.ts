import { Project } from "../../types/project";

export function defaultPlanningText(project: Project | undefined): string {
  return project ? `Plan '${project.title}' activities` : `Plan my day`;
}
