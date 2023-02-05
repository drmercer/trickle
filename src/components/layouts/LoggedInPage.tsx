import { ReactNode } from "react";
import { useAuthState } from "../../hooks/auth";
import { LoadingPage } from "../pages/LoadingPage";
import { LoginPage } from "../pages/LoginPage";

export interface LoggedInPageProps {
  // TODO add fallback prop
  children: ReactNode;
}

export function LoggedInPage({ children }: LoggedInPageProps) {
  const { isAuthed, isLoading } = useAuthState();

  if (isLoading) {
    return <LoadingPage why={`Waiting for auth: ${isLoading}`} />
  } else if (isAuthed) {
    return <>
      {children}
    </>
  } else {
    return <LoginPage />
  }
}
