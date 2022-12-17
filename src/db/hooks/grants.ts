import { NewGrant, randomGrantId } from './../../types/grant';
import { useMutation, useQuery } from "../../../convex/_generated/react";
import { Grant } from "../../types/grant";
import { transformQueryIfLoaded } from './utils';
import { RevokeGrantParams } from '../../../convex/grant/revoke';


export function useGrantsList(): Grant[] | undefined {
  return useQuery('grant/list');
}

export function useGrantAdd(): (params: NewGrant) => Promise<unknown> {
  return useMutation('grant/add').withOptimisticUpdate((localStore, params: NewGrant) => {
    transformQueryIfLoaded(localStore, 'grant/list', [], (currentList): Grant[] => {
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
}

export type { RevokeGrantParams };

export function useGrantRevoke(): (p: RevokeGrantParams) => Promise<unknown> {
  return useMutation('grant/revoke').withOptimisticUpdate((localStore, { id }: RevokeGrantParams) => {
    transformQueryIfLoaded(localStore, 'grant/list', [], (currentList): Grant[] =>
      currentList.filter(g => g._id.toString() !== id.toString())
    );
  });
}
