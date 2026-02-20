import { useExtensionMessageHandler } from '../providers/ExtensionsProvider';
import { useTaskStore } from '../../db/hooks/taskstore';
import { useTaskAdd } from '../../db/hooks/task';
import { parseUserText } from '../../fn/task/shorthand';
import { Priority, priorityToDisplayOrder } from '../newtask/AddTaskView';
import type { ProjectId } from '../../types/project';

export function ExtensionTaskHandler() {
  const taskStore = useTaskStore();
  const addTask = useTaskAdd();

  useExtensionMessageHandler(({ extension, message }) => {
    if (message.type === 'add') {
      const tasksToAdd = message.tasks;

      if (!Array.isArray(tasksToAdd)) {
        console.warn('Extension sent trickleAction: add without tasks array');
        return;
      }

      const { addTasksEnabled, targetProjectId, targetPriority } =
        extension.record;

      if (!addTasksEnabled) {
        console.log(
          `Extension ${extension.record._id} tried to add tasks but addTasksEnabled is false`,
        );
        return;
      }

      const projectId = (targetProjectId ?? null) as ProjectId | null;
      const priority = (targetPriority ?? Priority.Next) as Priority;

      const processTasks = async () => {
        const addedInThisBatch = new Set<string>();
        const extensionTasks = taskStore.open.filter(
          (t) => t.extensionId === extension.record._id,
        );
        const existingTaskNames = new Set(
          extensionTasks.map(
            (t) =>
              parseUserText(t.text, { projects: taskStore.projects }).taskText,
          ),
        );

        for (const taskData of tasksToAdd) {
          const text = typeof taskData === 'string' ? taskData : taskData?.text;
          if (typeof text !== 'string') {
            console.warn('Received non-string task text in add:', taskData);
            continue;
          }

          const {
            taskText: newTaskName,
            urgentAt,
            doableAfter,
            instanceOfProject: parsedInstanceOfProject,
          } = parseUserText(text, { projects: taskStore.projects });

          if (!newTaskName) continue;

          // Deduplicate against local batch
          if (addedInThisBatch.has(newTaskName)) {
            continue;
          }

          // Deduplicate against existing tasks from the same extension
          if (existingTaskNames.has(newTaskName)) {
            console.log(
              `Skipping duplicate task from extension ${extension.record._id}: ${newTaskName}`,
            );
            continue;
          }

          addedInThisBatch.add(newTaskName);

          const displayOrder = priorityToDisplayOrder(
            priority,
            projectId,
            taskStore,
          );

          await addTask({
            text,
            displayOrder,
            projectId,
            urgent: urgentAt ? { at: urgentAt } : undefined,
            doable: doableAfter ? { at: doableAfter } : undefined,
            instanceOfProject: parsedInstanceOfProject?.id ?? null,
            extensionId: extension.record._id,
          });
        }
      };

      processTasks();
    }
  });

  return null;
}
