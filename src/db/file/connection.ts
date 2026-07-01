import { useCallback } from 'react';
import { useFileData } from '../../fs/TrcklProvider';
import {
  type Connection,
  type ConnectionId,
  type NewConnection,
} from '../../types/connection';
import {
  addRecord,
  deleteRecord,
  getRecords,
  type RecordId,
} from '../../types/trckl';

export function useConnectionList(): Connection[] {
  const { data } = useFileData();
  const connections = getRecords(data, 'connections');
  return connections.map((c) => ({
    id: c._id as unknown as ConnectionId,
    name: c.name,
    typeDetails: c.typeDetails,
  }));
}

function newApiKey(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

export function useAddConnection() {
  const { updateData } = useFileData();

  return useCallback(
    async (params: NewConnection) => {
      await updateData((data) => {
        const typeDetails =
          params.typeDetails.type === 'api'
            ? { ...params.typeDetails, apiKey: newApiKey() }
            : params.typeDetails;

        return addRecord(data, 'connections', {
          name: params.name,
          typeDetails,
        });
      });
    },
    [updateData],
  );
}

export function useRevokeConnection() {
  const { updateData } = useFileData();

  return useCallback(
    async (id: ConnectionId) => {
      await updateData((data) => {
        return deleteRecord(
          data,
          'connections',
          id as unknown as RecordId<'connections'>,
        );
      });
    },
    [updateData],
  );
}
