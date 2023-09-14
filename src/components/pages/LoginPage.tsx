import { useAuthState } from '../../hooks/auth';
import { StandardLayout } from '../layouts/StandardLayout';
import { Button } from '../ui/Button';

export function LoginPage() {
  const { logIn } = useAuthState();

  return (
    <StandardLayout>
      <h1>Welcome to Trickle</h1>
      <p>You need to log in.</p>
      <Button onClick={logIn}>Log in</Button>
    </StandardLayout>
  );
}
