import { mutation } from '../_generated/server';
import { v } from 'convex/values';
import { getAuthOwnerIdOrThrow } from '../util/auth';
import { fillNewTask, type PlannedTask, isPlanned } from '../../src/types/task';
import { getDisplayOrderForMovingToIdx } from '../../src/fn/task/plan';
import { parseUserText } from '../../src/fn/task/shorthand';
import type { Doc, Id } from '../_generated/dataModel';

export const emitEvent = mutation({
  args: {
    extensionId: v.id('extensions'),
    eventText: v.string(),
  },
  handler: async (ctx, args) => {
    const ownerId = await getAuthOwnerIdOrThrow(ctx, {});
    const extension = await ctx.db.get(args.id);

    if (!extension || extension.ownerId !== ownerId) {
      throw new Error('Extension not found or access denied');
    }

    const rules = extension.externalEventRules || [];
    let matchedRule = null;
    let matchResult = null;

    for (const rule of rules) {
      const regex = new RegExp(rule.regex);
      const match = args.eventText.match(regex);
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
      outputText = outputText.replace(new RegExp(`\\\\${i}`, 'g'), matchResult[i]);
    }

    // Get projects to pass to parseUserText
    const projects = await ctx.db
      .query('projects')
      .withIndex('by_owner', (q) => q.eq('ownerId', ownerId).eq('archived', false))
      .collect();

    const parsed = parseUserText(outputText, {
      projects: projects.map((p) => ({
        ...p,
        id: p._id,
      })),
    });

    const taskText = parsed.taskText || outputText;

    // Deduplicate against existing tasks from the same extension
    const existingTasks = await ctx.db
      .query('tasks')
      .withIndex('by_extension', (q) => q.eq('extensionId', args.extensionId))
      .collect();

    const duplicate = existingTasks.find(
      (t) => t.text === taskText && !t.complete,
    );

    if (duplicate) {
      // Update existing task
      const updates: Partial<Doc<'tasks'>> = {};
      if (parsed.urgentAt) {
        const existingUrgentAt = duplicate.urgent?.at;
        const newUrgentAt = parsed.urgentAt;
        if (!existingUrgentAt || newUrgentAt < existingUrgentAt) {
          updates.urgent = { at: newUrgentAt, appliedAt: Date.now() };
        }
      }
      if (Object.keys(updates).length > 0) {
        await ctx.db.patch(duplicate._id, updates);
      }
      return duplicate._id;
    } else {
      // Create new task
      const projectId = matchedRule.projectId || parsed.instanceOfProject?.id || null;
      let displayOrder: number | null = null;

      if (matchedRule.priority === 'next') {
        // Need to calculate displayOrder for 'next'
        // This is tricky because getNextDisplayOrder logic is complex and uses active tasks
        // For simplicity in the backend, let's just put it at the beginning of the project
        const siblings = await ctx.db
          .query('tasks')
          .withIndex('by_owner', (q) => q.eq('ownerId', ownerId).eq('complete', undefined))
          .collect();
        const projectSiblings = siblings
          .filter((s) => (s.projectId ?? null) === projectId && s.displayOrder !== null)
          .sort((a, b) => (a.displayOrder as number) - (b.displayOrder as number)) as PlannedTask[];

        displayOrder = getDisplayOrderForMovingToIdx(projectSiblings, 0);
      } else if (matchedRule.priority === 'later') {
        const siblings = await ctx.db
          .query('tasks')
          .withIndex('by_owner', (q) => q.eq('ownerId', ownerId).eq('complete', undefined))
          .collect();
        const projectSiblings = siblings
          .filter((s) => (s.projectId ?? null) === projectId && s.displayOrder !== null)
          .sort((a, b) => (a.displayOrder as number) - (b.displayOrder as number)) as PlannedTask[];

        displayOrder = getDisplayOrderForMovingToIdx(projectSiblings, projectSiblings.length);
      }

      const newTaskDeets = {
        text: taskText,
        projectId: projectId as Id<'projects'> | null,
        displayOrder,
        urgent: parsed.urgentAt ? { at: parsed.urgentAt, appliedAt: Date.now() } : undefined,
        doable: parsed.doableAfter ? { at: parsed.doableAfter, appliedAt: Date.now() } : undefined,
        extensionId: args.extensionId,
      };

      const newId = await ctx.db.insert('tasks', {
        ...fillNewTask(newTaskDeets),
        ownerId,
      });

      await ctx.db.insert('activities', {
        type: 'task_added',
        timestamp: Date.now(),
        ownerId,
        taskId: newId,
      });

      return newId;
    }
  },
});
