import { useCallback } from "react";
import { useMutation } from "../../../convex/_generated/react";
import { NewProject } from "../../types/project";

export function useAddProject() {
  const m = useMutation('project/add');
  return useCallback((p: NewProject) => {
    return m({ p });
  }, [m])
}
