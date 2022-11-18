import { Link } from '../src/components/pres/Link';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { getRememberedWorkspace } from '../src/utils/rememberworkspace';
import styles from '../styles/Home.module.css';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const workspaceId = getRememberedWorkspace();
    if (workspaceId) {
      router.replace('/workspace/' + workspaceId);
    }
  }, [router])

  return (
    <div className={styles.container}>
      <h1>Welcome to trickle</h1>
      <p>Click the button below to create a new workspace and get started!</p>
      <Link href='/workspace/new'>New Workspace</Link>
    </div>
  )
}
