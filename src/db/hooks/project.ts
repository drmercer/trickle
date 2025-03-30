import { useCallback } from 'react';
import type { NewProject } from '../../types/project';
import { useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';

export function useAddProject() {
  const m = useMutation(api.project.add.default);
  return useCallback(
    (p: NewProject) => {
      return m({ p });
    },
    [m],
  );
}
