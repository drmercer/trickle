import { LoggedInPage } from "../../src/components/layouts/LoggedInPage";
import { UserPage } from "../../src/components/pages/UserPage";

export default function UserPageRoot() {
  return <LoggedInPage>
    <UserPage />
  </LoggedInPage>
}
