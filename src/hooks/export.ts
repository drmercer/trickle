import { useCallback } from 'react';
import { useConvex } from 'convex/react';
import { api } from '../../convex/_generated/api';
import type { TrickleJsonFile } from '../types/trckl';

export function useExportData() {
  const convex = useConvex();

  const exportData = useCallback(async (): Promise<TrickleJsonFile> => {
    const fetchAll = async <T extends keyof TrickleJsonFile>(
      queryPtr: any,
    ): Promise<TrickleJsonFile[T]> => {
      let cursor: string | null = null;
      const allResults: Record<string, any> = {};
      while (true) {
        const result: any = await convex.query(queryPtr, { cursor });
        for (const record of result.page) {
          const { _id, ownerId, ...rest } = record;
          allResults[_id] = rest;
        }
        if (result.isDone) {
          break;
        }
        cursor = result.continueCursor;
      }
      return allResults as TrickleJsonFile[T];
    };

    const [connections, tasks, projects, activities, extensions] =
      await Promise.all([
        fetchAll<'connections'>(api.user.export.connections),
        fetchAll<'tasks'>(api.user.export.tasks),
        fetchAll<'projects'>(api.user.export.projects),
        fetchAll<'activities'>(api.user.export.activities),
        fetchAll<'extensions'>(api.user.export.extensions),
      ]);

    const data: TrickleJsonFile = {
      connections,
      tasks,
      projects,
      activities,
      extensions,
    };

    return data;
  }, [convex]);

  return exportData;
}
