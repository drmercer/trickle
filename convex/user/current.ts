import { User } from "../../src/types/user";
import { withAuth } from "../util/auth";
import { query } from "../_generated/server";

export default query(withAuth(async ({ user }): Promise<User | null> => {
  return user || null;
}));
