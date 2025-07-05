import { useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import type { Doc } from '../../../convex/_generated/dataModel';

/**
 * Fetches the list of extensions for the current user from the database.
 */
export function useConfiguredExtensionList(): Doc<'extensions'>[] | undefined {
  const dbExtensions = useQuery(api.extensions.list, {});

  return dbExtensions;
}
