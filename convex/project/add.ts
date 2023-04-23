import { NewProject } from "../../src/types/project";
import { Doc } from "../_generated/dataModel";
import { MutationCtx, mutation } from "../_generated/server";
import { withAuth } from "../util/auth";
import { deflateNewProject } from "../util/convexproject";

type P = { p: NewProject }

export default mutation(withAuth<void, MutationCtx, P>(async ({ db, user, connection }, { p }) => {
  const ownerId = connection?.ownerId ?? user?._id;
  if (!ownerId) {
    throw new Error('Not authenticated');
  }
  const message: Omit<Doc<'projects'>, '_id' | '_creationTime'> = {
    ownerId,
    ...deflateNewProject(p),
    archived: false,
  };
  await db.insert("projects", message);
}));
