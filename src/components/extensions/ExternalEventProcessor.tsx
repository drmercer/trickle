import { useExtensionMessageHandler } from '../providers/ExtensionsProvider';
import { useTaskStore } from '../../db/hooks/taskstore';
import { useTaskMutation } from '../../db/hooks/task';
import { parseUserText } from '../../fn/task/shorthand';
import { DEFAULT_RULES, priorityToDisplayOrder } from '../../fn/task/priority';
import { Priority } from '../../types/priority';

export function ExternalEventProcessor() {
  const taskStore = useTaskStore();
  const taskMutation = useTaskMutation();

  useExtensionMessageHandler(({ extension, message }) => {
    if (message.type !== 'emitExternalEvent') {
      return;
    }

    const rules = extension.record.externalEventRules || DEFAULT_RULES;
    let matchedRule = null;
    let matchResult = null;

    for (const rule of rules) {
      const regex = new RegExp(rule.regex);
      const match = message.eventText.match(regex);
      if (match) {
        matchedRule = rule;
        matchResult = match;
        break;
      }
    }

    if (!matchedRule || !matchResult) {
      return;
    }

    let outputText = matchedRule.output;
    for (let i = 0; i < matchResult.length; i++) {
      outputText = outputText.replace(
        new RegExp(`\\\\${i}`, 'g'),
        matchResult[i],
      );
    }

    const parsed = parseUserText(outputText, {
      projects: taskStore.projects,
    });

    const taskText = parsed.taskText || outputText;

    // Deduplicate against existing tasks from the same extension
    const duplicate = taskStore.open.find(
      (t) =>
        t.extensionId === extension.record._id &&
        t.text === taskText &&
        !t.complete,
    );

    if (duplicate) {
      // Update existing task if applicable
      if (parsed.urgentAt) {
        const existingUrgentAt = duplicate.urgent?.at;
        const newUrgentAt = parsed.urgentAt;
        if (!existingUrgentAt || newUrgentAt < existingUrgentAt) {
          taskMutation({
            updates: [
              {
                _id: duplicate._id,
                urgent: { at: newUrgentAt, appliedAt: Date.now() },
              },
            ],
          }).catch((err) => console.error('Failed to update task:', err));
        }
      }
    } else {
      // Create new task
      const projectId =
        matchedRule.projectId || parsed.instanceOfProject?._id || null;
      const displayOrder = priorityToDisplayOrder(
        matchedRule.priority as Priority,
        projectId,
        taskStore,
      );

      taskMutation({
        newTasks: [
          {
            text: taskText,
            projectId,
            displayOrder,
            urgent: parsed.urgentAt
              ? { at: parsed.urgentAt, appliedAt: Date.now() }
              : undefined,
            doable: parsed.doableAfter
              ? { at: parsed.doableAfter, appliedAt: Date.now() }
              : undefined,
            extensionId: extension.record._id,
          },
        ],
      }).catch((err) => console.error('Failed to add task:', err));
    }
  });

  return null;
}
