import { useAuth0 } from "@auth0/auth0-react";
import { ReactNode } from "react";
import { LoadingPage } from "../pages/LoadingPage";

export interface LoggedInPageProps {
  // TODO add fallback prop
  children: ReactNode;
}

export function LoggedInPage({ children }: LoggedInPageProps) {
  const { isLoading, isAuthenticated, loginWithRedirect } = useAuth0();

  if (isLoading) {
    return <LoadingPage />
  } else if (isAuthenticated) {
    return <>
      {children}
    </>
  } else {
    return <>
      <p>You need to log in.</p>
      <button onClick={loginWithRedirect}>Log in</button>
    </>
  }
}
