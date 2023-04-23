import { LoggedInPage } from "../../../src/components/layouts/LoggedInPage";
import { ConnectionsPage } from "../../../src/components/pages/ConnectionsPage";

export default function ConnectionsIndex() {
  return <LoggedInPage>
    <ConnectionsPage />
  </LoggedInPage>
}
