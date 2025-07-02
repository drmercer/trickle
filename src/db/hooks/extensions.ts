import { useMemo } from 'react';
import { useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import type { Doc, Id } from '../../../convex/_generated/dataModel';

// This interface defines the shape of extension objects as returned by the database.
// It should align with Doc<'extensions'> or be a subset of it if further client-side processing adds more fields.
// Based on user feedback, 'name', 'icon', 'scope' are not part of this base DB type.
export interface ClientExtension extends Doc<'extensions'> {
}

/**
 * Fetches the list of extensions for the current user from the database.
 *
 * @returns An array of `ClientExtension` objects (effectively `Doc<'extensions'>[]`),
 *          or `undefined` if still loading.
 */
export function useExtensions(): ClientExtension[] | undefined {
  const dbExtensions = useQuery(api.extensions.list, {});

  return useMemo(() => {
    if (dbExtensions === undefined) {
      return undefined;
    }
    return dbExtensions as ClientExtension[];
  }, [dbExtensions]);
}
