import { useDebug } from '../../hooks/debug';

export interface LoadingPageProps {
  why: string;
}

export function LoadingPage({ why }: LoadingPageProps) {
  const debug = useDebug();
  return (
    <div class="t-fullheight">
      <div>
        <div>Loading...</div>
        {debug && <aside>({why} ...)</aside>}
      </div>
    </div>
  );
}
