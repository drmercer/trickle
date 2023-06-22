import { useDebug } from "../../hooks/debug";
import { StandardLayout } from "../layouts/StandardLayout";
import s from './LoadingPage.module.css';

export interface LoadingPageProps {
  why: string
}

export function LoadingPage({ why }: LoadingPageProps) {
  const debug = useDebug();
  return <StandardLayout>
    <div className={s.loading}>
      Loading...
    </div>
    {debug && <aside>
      ({why} ...)
    </aside>}
  </StandardLayout>
}
