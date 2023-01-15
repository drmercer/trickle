import { useAuthState } from "../../hooks/auth";
import { StandardLayout } from "../layouts/StandardLayout";

export function LoginPage() {
  const { logIn } = useAuthState();

  return <StandardLayout>
    <h1>Welcome to Trickle</h1>
    <p>You need to log in.</p>
    <button onClick={logIn}>Log in</button>
  </StandardLayout>
}
