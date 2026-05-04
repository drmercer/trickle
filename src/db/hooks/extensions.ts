import {
  validateExtensionUrl,
  type ValidatedExtensionUrl,
} from '../../fn/extensionfns';
import type { RecordFromFile } from '../../types/trckl';
import { useExtensionList } from '../file/extension';

interface ValidatedExtension extends Omit<RecordFromFile<'extensions'>, 'url'> {
  url: ValidatedExtensionUrl;
}

export interface ValidExtension extends ValidatedExtension {
  url: ValidatedExtensionUrl & { valid: true };
}
export interface InvalidExtension extends ValidatedExtension {
  url: ValidatedExtensionUrl & { valid: false };
}

/**
 * Checks if a given extension passed URL validation.
 */
function isValidExtension(
  extension: ValidatedExtension,
): extension is ValidExtension {
  return extension.url.valid;
}

/**
 * Checks if a given extension failed URL validation.
 *
 * This is the opposite of `isValidExtension`.
 */
function isInvalidExtension(
  extension: ValidatedExtension,
): extension is InvalidExtension {
  return !isValidExtension(extension);
}

/**
 * Fetches the list of extensions for the current user from the database.
 *
 * This returns an array of ValidatedExtensions, which may or may not be ValidExtensions. This makes it more difficult to accidentally load an unsafe URL.
 */
function useRawExtensions(): ValidatedExtension[] | undefined {
  const dbExtensions = useExtensionList()?.map(validateExtension);

  return dbExtensions;
}

export function useRawValidExtensions(): ValidExtension[] | undefined {
  return useRawExtensions()?.filter(isValidExtension);
}

export function useRawInvalidExtensions(): InvalidExtension[] | undefined {
  return useRawExtensions()?.filter(isInvalidExtension);
}

function validateExtension(
  extension: RecordFromFile<'extensions'>,
): ValidatedExtension {
  const validation = validateExtensionUrl(extension.url);
  return {
    ...extension,
    url: validation,
  };
}
