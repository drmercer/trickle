import { LoggedInPage } from "../../src/components/LoggedInPage";
import { GrantsPage } from "../../src/components/pages/GrantsPage";

export default function GrantsIndex() {
  return <LoggedInPage>
    <GrantsPage />
  </LoggedInPage>
}
