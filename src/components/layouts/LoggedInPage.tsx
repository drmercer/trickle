import { useAuth0 } from "@auth0/auth0-react";
import { ReactNode } from "react";
import { LoadingPage } from "../pages/LoadingPage";
import { LoginPage } from "../pages/LoginPage";

export interface LoggedInPageProps {
  // TODO add fallback prop
  children: ReactNode;
}

export function LoggedInPage({ children }: LoggedInPageProps) {
  const { isLoading, isAuthenticated } = useAuth0();

  if (isLoading) {
    return <LoadingPage />
  } else if (isAuthenticated) {
    return <>
      {children}
    </>
  } else {
    return <LoginPage />
  }
}
