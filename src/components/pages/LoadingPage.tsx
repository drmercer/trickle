import { useDebug } from "../../hooks/debug";
import { StandardLayout } from "../layouts/StandardLayout";

export interface LoadingPageProps {
  why: string
}

export function LoadingPage({ why }: LoadingPageProps) {
  return <StandardLayout>
    <p>
      Loading...
    </p>
    <aside>
      ({why} ...)
    </aside>
  </StandardLayout>
}
