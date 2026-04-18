import { useCallback } from 'react';
import { useConvex } from 'convex/react';
import { api } from '../../convex/_generated/api';
import type { TrickleJsonFile } from '../types/trckl';

export function useExportData() {
  const convex = useConvex();

  const exportData = useCallback(async (): Promise<TrickleJsonFile> => {
    const fetchAll = async (queryPtr: any) => {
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
      return allResults;
    };

    const [connections, tasks, projects, activities, extensions] =
      await Promise.all([
        fetchAll(api.user.export.connections),
        fetchAll(api.user.export.tasks),
        fetchAll(api.user.export.projects),
        fetchAll(api.user.export.activities),
        fetchAll(api.user.export.extensions),
      ]);

    return {
      connections,
      tasks,
      projects,
      activities,
      extensions,
    } as TrickleJsonFile;
  }, [convex]);

  return exportData;
}
