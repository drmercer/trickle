import { LoggedInPage } from "../src/components/layouts/LoggedInPage";
import { Index as IndexPage } from "../src/components/Index";

export default function Index() {

  return (
    <LoggedInPage>
      <IndexPage></IndexPage>
    </LoggedInPage>
  )
}
