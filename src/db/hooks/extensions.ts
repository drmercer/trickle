import { useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';

/**
 * Fetches the list of extensions for the current user.
 * The ownerId is determined on the server from the authenticated session.
 *
 * @returns An array of extensions, or undefined if still loading or not authenticated.
 */
export function useExtensions() {
  const extensions = useQuery(api.extensions.list, {});

  return extensions;
}
