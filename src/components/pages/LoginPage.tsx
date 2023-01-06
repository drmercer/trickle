import { useAuth0 } from "@auth0/auth0-react";
import { StandardLayout } from "../layouts/StandardLayout";

export function LoginPage() {
  const { loginWithRedirect } = useAuth0();

  return <StandardLayout>
    <h1>Welcome to Trickle</h1>
    <p>You need to log in.</p>
    <button onClick={loginWithRedirect}>Log in</button>
  </StandardLayout>
}
