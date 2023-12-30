import { useAuthedUser } from '../../hooks/auth';
import { AppBar } from '../AppBar';
import { DebugLinks } from '../DebugLinks';
import { StandardLayout } from '../layouts/StandardLayout';
import { Button } from '../ui/Button';
import { Link } from '../ui/Link';

export function UserPage() {
  const { user, isDeveloper, logOut } = useAuthedUser();

  return (
    <StandardLayout header={<AppBar />}>
      <div>
        You are logged in as <strong>{user.email || 'unknown'}</strong>
      </div>
      <Button onClick={logOut}>Log out</Button>
      {isDeveloper && (
        <div>
          <DebugLinks />
        </div>
      )}
      <Link href="/app/connections">Manage connections</Link>
    </StandardLayout>
  );
}
