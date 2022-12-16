import { Link } from './pres/Link';
import { useAuthedUser } from '../hooks/auth';

export function Index() {
  const { user, logOut } = useAuthedUser();

  return (
    <div>
      <h1>Welcome to trickle</h1>
      <p>You are logged in as <strong>{user.name ?? 'Unknown'}</strong> <button onClick={logOut}>Log out</button></p>
      <p><Link href='/plan'>My plan</Link></p>
    </div>
  )
}
