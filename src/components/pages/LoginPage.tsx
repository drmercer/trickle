import { useAuthState } from '../../hooks/auth';
import { StandardLayout } from '../layouts/StandardLayout';
import { Button } from '../ui/Button';

export function LoginPage() {
  const { logIn } = useAuthState();

  return (
    <StandardLayout>
      <h1>Trickle</h1>
      <p>
        A web app to help you prioritize your tasks and focus on one thing at a
        time.
      </p>
      <p>
        <strong>
          Looks like you're not logged in yet. Log in or sign up using the
          button below!
        </strong>
      </p>
      <Button onClick={logIn}>Log in</Button>
    </StandardLayout>
  );
}
