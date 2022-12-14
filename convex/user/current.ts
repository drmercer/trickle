import { User } from "../../src/types/user";
import { findUserForTokenId } from "../util/auth";
import { query } from "../_generated/server";

export default query(async ({ db, auth }): Promise<User | null> => {
  const identity = await auth.getUserIdentity();
  if (!identity) {
    return null;
  }
  const user = await findUserForTokenId(db, identity.tokenIdentifier);
  return user || null;
});
