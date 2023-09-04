import { useContext } from "react";
import { TaskStoreContext } from "../../context/taskstore";
import { headTaskAncestryForStore } from "../../fn/task/parent";
import { Task, TaskId, TasksStore } from "../../types/task";
import { Project, ProjectId } from "../../types/project";
import { useNow } from "../../hooks/datetime";

export function useTaskStore(): TasksStore {
  const store = useContext(TaskStoreContext);
  if (!store) {
    throw new Error('This component must only be used inside a TaskStoreProvider!')
  }
  return store;
}

export function useTasksByProject(projectId: ProjectId | null, nullMeansRoot: boolean = true): Task[] {
  const { byProject } = useTaskStore();
  if (!projectId && !nullMeansRoot) {
    return [];
  }
  return byProject.get(projectId || null) ?? [];
}

export function useTaskById(taskId: TaskId): Task
export function useTaskById(taskId: TaskId | null | undefined): Task | undefined
export function useTaskById(taskId: TaskId | null | undefined): Task | undefined {
  const { byId } = useTaskStore();
  if (!taskId) {
    return undefined;
  }
  const task = byId.get(taskId);
  if (!task) {
    throw new Error(`Task '${taskId}' not found!`)
  }
  return task;
}

export function useHeadTask() {
  const taskStore = useTaskStore();
  const now = useNow();
  return headTaskAncestryForStore(taskStore, now);
}

export function useActiveTasks(): Set<TaskId> {
  const { ancestry } = useHeadTask();
  return new Set(ancestry.map(t => t._id));
}

export function useProjectById(projectId: ProjectId): Project
export function useProjectById(projectId: ProjectId | null | undefined): Project | undefined
export function useProjectById(projectId: ProjectId | null | undefined): Project | undefined {
  const { projects } = useTaskStore();
  if (!projectId) {
    return undefined;
  }
  const project = projects.find(p => p.id === projectId);
  if (!project) {
    throw new Error(`Project '${projectId}' not found!`);
  }
  return project;
}
