import { useAuthedUser } from "../../hooks/auth";
import { AppBar } from "../AppBar";
import { DebugLinks } from "../DebugLinks";
import { StandardLayout } from "../layouts/StandardLayout";
import { Button } from "../ui/Button";

export function UserPage() {
  const { user, isDeveloper } = useAuthedUser();

  return <StandardLayout header={<AppBar />}>
    <div>You are logged in as <strong>{user.email || 'unknown'}</strong></div>
    <Button>Log out</Button>
    {isDeveloper && <div>
      <DebugLinks />
    </div>}
  </StandardLayout>
}
