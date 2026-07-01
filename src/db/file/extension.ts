import { useCallback } from 'react';
import { useFileData } from '../../fs/TrcklProvider';
import {
  addRecord,
  deleteRecord,
  getRecords,
  patchRecord,
  type RecordFromFile,
  type RecordId,
} from '../../types/trckl';

export function useExtensionList(): RecordFromFile<'extensions'>[] {
  const { data } = useFileData();
  return getRecords(data, 'extensions');
}

export function useAddExtension() {
  const { updateData } = useFileData();

  return useCallback(
    async (args: { url: string; deviceId?: string }) => {
      await updateData((data) => {
        return addRecord(data, 'extensions', {
          url: args.url,
          deviceId: args.deviceId,
        });
      });
    },
    [updateData],
  );
}

export function useRemoveExtension() {
  const { updateData } = useFileData();

  return useCallback(
    async (id: RecordId<'extensions'>) => {
      await updateData((data) => {
        return deleteRecord(data, 'extensions', id);
      });
    },
    [updateData],
  );
}

export function useUpdateExtensionRules() {
  const { updateData } = useFileData();

  return useCallback(
    async (
      id: RecordId<'extensions'>,
      rules: NonNullable<RecordFromFile<'extensions'>['externalEventRules']>,
    ) => {
      await updateData((data) => {
        return patchRecord(data, 'extensions', {
          _id: id,
          externalEventRules: rules,
        });
      });
    },
    [updateData],
  );
}
