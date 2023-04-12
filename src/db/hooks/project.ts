import { useMutation } from "../../../convex/_generated/react";

export function useAddProject() {
  return useMutation('project/add');
}
