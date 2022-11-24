import { NewGrant } from './../../src/types/grant';
import { mutation } from "../_generated/server";

export default mutation(({ db }, params: NewGrant) => {
  return db.insert("grants", params);
});
