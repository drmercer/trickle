import { NewProject } from "../../src/types/project";
import { Doc } from "../_generated/dataModel";
import { mutation } from "../_generated/server";
import { withAuth } from "../util/auth";
import { deflateNewProject } from "../util/convexproject";

export default mutation(withAuth(async ({ db, user, grant }, params: NewProject) => {
  const ownerId = grant?.ownerId ?? user?._id;
  if (!ownerId) {
    throw new Error('Not authenticated');
  }
  const message: Omit<Doc<'projects'>, '_id' | '_creationTime'> = {
    ownerId,
    ...deflateNewProject(params),
    archived: false,
  };
  await db.insert("projects", message);
}));
