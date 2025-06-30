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

// Use a variable for the URL path to avoid magic strings
const TEST_EXTENSION_PATH = '/extensions/test-extension';

const testExtension: ClientExtension = {
  _id: 'static-ext-trickle-test' as Id<'extensions'>,
  _creationTime: Date.now(),
  ownerId: 'static-owner-for-test-ext' as Id<'users'>,
  // Generate absolute URL for the test extension to ensure origin matching works correctly.
  // This needs to be client-side, so it's constructed dynamically.
  // Note: This means `testExtension` object can't be a pure top-level const if `window` is needed at init.
  // However, `useMemo` below runs client-side, so it's fine to construct it there.
  // For now, we'll prepare the path and construct the full URL inside useMemo.
  url: '', // Placeholder, will be replaced in useMemo
  // name, icon, scope removed as per user feedback.
  // These properties are presumably added/managed by UI components or other logic
  // that consumes the data from this hook.
};

/**
 * Fetches the list of extensions for the current user from the database
 * and appends a static test extension for development/testing purposes.
 *
 * @returns An array of `ClientExtension` objects (effectively `Doc<'extensions'>[]`),
 *          or `undefined` if still loading.
 */
export function useExtensions(): ClientExtension[] | undefined {
  const dbExtensions = useQuery(api.extensions.list, {}); // Returns Doc<'extensions'>[] | undefined

  return useMemo(() => {
    if (typeof window === 'undefined') {
      // Cannot construct absolute URL on the server if this code runs during SSR/SSG for some reason.
      // Or if useQuery hasn't hydrated yet.
      return dbExtensions === undefined
        ? undefined
        : (dbExtensions as ClientExtension[]);
    }

    const currentTestExtension: ClientExtension = {
      ...testExtension,
      url: new URL(TEST_EXTENSION_PATH, window.location.origin).href,
    };

    if (dbExtensions === undefined) {
      // Data is not yet loaded or an error occurred
      // Still, we might want to return the test extension if it's meant to be always available
      // For now, let's only add it if dbExtensions are loaded, to keep behavior consistent.
      // Or, decide if test extension should show even if DB fetch fails.
      // Current logic: if dbExtensions is undefined, return undefined.
      return undefined;
    }

    // Ensure dbExtensions are treated as ClientExtension[].
    // This cast is safe if ClientExtension is indeed compatible with Doc<'extensions'>.
    let allExtensions: ClientExtension[] = dbExtensions as ClientExtension[];

    // Add the static test extension immutably if it's not already in the list.
    if (!allExtensions.find((ext) => ext._id === currentTestExtension._id)) {
      allExtensions = allExtensions.concat(currentTestExtension);
    }

    return allExtensions;
  }, [dbExtensions]);
}
