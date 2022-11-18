import { Link } from '../src/components/pres/Link';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { getRememberedWorkspace } from '../src/utils/rememberworkspace';

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    const workspaceId = getRememberedWorkspace();
    if (workspaceId) {
      router.replace('/workspace/' + workspaceId);
    }
  }, [router])

  return (
    <div>
      <h1>Welcome to trickle</h1>
      <p>Click the button below to create a new workspace and get started!</p>
      <Link href='/workspace/new'>New Workspace</Link>
    </div>
  )
}
