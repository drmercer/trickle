import { ConnectionId, NewConnection } from '../../types/connection';
import { useMutation, useQuery } from "../../../convex/_generated/react";
import { Connection } from "../../types/connection";
import { useCallback } from 'react';
import { useWithSavingState } from '../../components/providers/SavingStateProvider';


export function useConnectionsList(): Connection[] | undefined {
  return useQuery('connection/list', {});
}

export function useConnectionAdd(): (params: NewConnection) => Promise<unknown> {
  const m = useMutation('connection/add');
  return useWithSavingState(
    useCallback((params: NewConnection) => {
      return m({ params });
    }, [m])
  )
}

export function useConnectionRevoke(): (id: ConnectionId) => Promise<unknown> {
  const m = useMutation('connection/revoke');
  return useWithSavingState(
    useCallback((id: ConnectionId) => {
      return m({ id });
    }, [m])
  );
}
