import { NewGrant, randomGrantId } from './../../types/grant';
import { useMutation, useQuery } from "../../../convex/_generated/react";
import { Grant } from "../../types/grant";
import { transformQueryIfLoaded } from './utils';
import { RevokeGrantParams } from '../../../convex/grant/revoke';
import { useCallback } from 'react';


export function useGrantsList(): Grant[] | undefined {
  return useQuery('grant/list', {});
}

export function useGrantAdd(): (params: NewGrant) => Promise<unknown> {
  const m = useMutation('grant/add').withOptimisticUpdate((localStore, { params }) => {
    transformQueryIfLoaded(localStore, 'grant/list', { params }, (currentList): Grant[] => {
      return [
        ...currentList,
        {
          _id: randomGrantId(),
          ownerId: currentList[0]?.ownerId!, // TODO clean this up someday - maybe don't even send ownerId to client? Or something
          ...params,
        },
      ];
    });
  });
  return useCallback((params: NewGrant) => {
    return m({ params });
  }, [m])
}

export type { RevokeGrantParams };

export function useGrantRevoke(): (p: RevokeGrantParams) => Promise<unknown> {
  return useMutation('grant/revoke').withOptimisticUpdate((localStore, { id }: RevokeGrantParams) => {
    transformQueryIfLoaded(localStore, 'grant/list', {}, (currentList): Grant[] =>
      currentList.filter(g => g._id.toString() !== id.toString())
    );
  });
}
