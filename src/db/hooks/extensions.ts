import { useMemo } from 'react';
import { useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import type { Doc, Id } from '../../../convex/_generated/dataModel';

// This interface defines the shape of extension objects as returned by the database.
// It should align with Doc<'extensions'> or be a subset of it if further client-side processing adds more fields.
// Based on user feedback, 'name', 'icon', 'scope' are not part of this base DB type.
export interface ClientExtension extends Doc<'extensions'> {
  // Fields like name, icon, scope are handled by other parts of the UI or higher-order components,
  // not enforced at this data-fetching layer.
  // Ensure this type accurately reflects what `api.extensions.list` returns plus system fields.
  // Doc<'extensions'> already includes _id, _creationTime, ownerId, url.
}

/**
 * Fetches the list of extensions for the current user from the database.
 *
 * @returns An array of `ClientExtension` objects (effectively `Doc<'extensions'>[]`),
 *          or `undefined` if still loading.
 */
export function useExtensions(): ClientExtension[] | undefined {
  const dbExtensions = useQuery(api.extensions.list, {}); // Returns Doc<'extensions'>[] | undefined

  // Simply return the database extensions.
  // The cast to ClientExtension[] is based on the assumption that Doc<'extensions'>
  // is compatible with ClientExtension, or that ClientExtension is a superset or identical.
  // If ClientExtension has fewer fields than Doc<'extensions'>, this cast is safe.
  // If ClientExtension adds client-only fields not present in Doc<'extensions'>,
  // further mapping would be needed if those fields are strictly required by consumers.
  // Given the current definition of ClientExtension, this direct return should be fine.
  return useMemo(() => {
    if (dbExtensions === undefined) {
      return undefined;
    }
    return dbExtensions as ClientExtension[];
  }, [dbExtensions]);
}
