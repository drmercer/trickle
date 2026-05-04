import type { ConnectionId, NewConnection } from '../../types/connection';
import type { Connection } from '../../types/connection';
import { useCallback } from 'react';
import { useWithSavingState } from '../../components/providers/SavingStateProvider';
import * as fileHooks from '../../db/file/connection';

export function useConnectionsList(): Connection[] | undefined {
  return fileHooks.useConnectionList();
}

export function useConnectionAdd(): (
  params: NewConnection,
) => Promise<unknown> {
  const m = fileHooks.useAddConnection();
  return useWithSavingState(
    useCallback(
      (params: NewConnection) => {
        return m(params);
      },
      [m],
    ),
  );
}

export function useConnectionRevoke(): (id: ConnectionId) => Promise<unknown> {
  const m = fileHooks.useRevokeConnection();
  return useWithSavingState(
    useCallback(
      (id: ConnectionId) => {
        return m(id);
      },
      [m],
    ),
  );
}
