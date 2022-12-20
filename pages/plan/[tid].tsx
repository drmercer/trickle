import { useRouter } from "next/router";
import { LoggedInPage } from "../../src/components/LoggedInPage";
import PlanPage from "../../src/components/PlanPage";

export default function PlanRoot() {
  const parentIdParam = useRouter().query['tid'];
  if (!parentIdParam) {
    return <></>
  }
  const parentId = String(parentIdParam);

  return (
    <LoggedInPage>
      <PlanPage parentId={parentId} />
    </LoggedInPage>
  )
}
