import { Link } from './ui/Link';

export function DebugLinks() {
  return (
    <>
      <Link
        href="https://todoist.com/add?project_id=2301528574"
        target="_blank"
      >
        Feedback
      </Link>
      {' | '}
      <Link href="https://github.com/drmercer/trickle" target="_blank">
        GitHub
      </Link>
      {' | '}
      <Link
        href="https://vercel.com/drmercer/trickle/deployments"
        target="_blank"
      >
        Vercel
      </Link>
      {' | '}
      {/* The unique ID in this URL is the client ID, which is public, so this is okay */}
      <Link
        href="https://manage.auth0.com/dashboard/us/trickle/applications/eEm9RNl9kyql0fC3QbREn5N5g1XJ2Wqx/settings"
        target="_blank"
      >
        Auth0
      </Link>
      {' | '}
      <Link
        href="https://dashboard.convex.dev/drmercer/work-queue/youthful-alpaca-451/data"
        target="_blank"
      >
        Convex (dev)
      </Link>
    </>
  );
}
