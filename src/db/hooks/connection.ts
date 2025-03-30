import type { ConnectionId, NewConnection } from '../../types/connection';
import type { Connection } from '../../types/connection';
import { useCallback } from 'react';
import { useWithSavingState } from '../../components/providers/SavingStateProvider';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';

export function useConnectionsList(): Connection[] | undefined {
  return useQuery(api.connection.list.default, {});
}

export function useConnectionAdd(): (
  params: NewConnection,
) => Promise<unknown> {
  const m = useMutation(api.connection.add.default);
  return useWithSavingState(
    useCallback(
      (params: NewConnection) => {
        return m({ params });
      },
      [m],
    ),
  );
}

export function useConnectionRevoke(): (id: ConnectionId) => Promise<unknown> {
  const m = useMutation(api.connection.revoke.default);
  return useWithSavingState(
    useCallback(
      (id: ConnectionId) => {
        return m({ id });
      },
      [m],
    ),
  );
}
