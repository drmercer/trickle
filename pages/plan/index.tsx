import { LoggedInPage } from "../../src/components/LoggedInPage";
import PlanPage from "../../src/components/PlanPage";

export default function PlanRoot() {
  return (
    <LoggedInPage>
      <PlanPage />
    </LoggedInPage>
  )
}
