import { LoggedInPage } from "../../../src/components/layouts/LoggedInPage";
import { GrantsPage } from "../../../src/components/pages/GrantsPage";

export default function GrantsIndex() {
  return <LoggedInPage>
    <GrantsPage />
  </LoggedInPage>
}
