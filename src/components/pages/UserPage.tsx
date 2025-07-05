import { useAuthedUser } from '../../hooks/auth';
import { DebugLinks } from '../DebugLinks';
import { Button } from '../ui/Button';
import { Link } from '../ui/Link';

export function UserPage() {
  const { user, isDeveloper, logOut } = useAuthedUser();

  return (
    <div>
      <div>
        You are logged in as <strong>{user.email || 'unknown'}</strong>
      </div>
      <div>
        <Button onClick={logOut}>Log out</Button>
        <Button onClick={() => window.location.reload()}>Reload</Button>
      </div>
      {isDeveloper && (
        <div>
          <DebugLinks />
        </div>
      )}
      <Link href="/app/connections">Manage connections</Link>
    </div>
  );
}
