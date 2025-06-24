import { useDebug } from '../../hooks/debug';
import { StandardLayout } from '../layouts/StandardLayout';

export interface LoadingPageProps {
  why: string;
}

export function LoadingPage({ why }: LoadingPageProps) {
  const debug = useDebug();
  return (
    <StandardLayout>
      <div>Loading...</div>
      {debug && <aside>({why} ...)</aside>}
    </StandardLayout>
  );
}
