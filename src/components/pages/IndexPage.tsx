import { Link } from '../ui/Link';

export function Index() {
  return (
    <div>
      {/* Above the fold */}
      <div>
        <h1>Welcome to Trickle!</h1>
        <div>
          <Link href="/app">Get started</Link>
        </div>
      </div>
      {/* Below the fold */}
      <div>Built by Dan Mercer</div>
    </div>
  );
}
