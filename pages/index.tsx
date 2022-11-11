import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { randomWorkspaceId } from '../src/utils/id';
import { getRememberedWorkspace } from '../src/utils/rememberworkspace';
import styles from '../styles/Home.module.css';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const workspaceId = getRememberedWorkspace();
    if (workspaceId) {
      router.push('/workspace/' + workspaceId);
    }
  }, [router])

  function createNewWorkspace() {
    router.push('/workspace/' + randomWorkspaceId());
  }

  return (
    <div className={styles.container}>
      <h1>Welcome to trickle</h1>
      <p>Click the button below to create a new workspace and get started!</p>
      <button onClick={createNewWorkspace}>New Workspace</button>
    </div>
  )
}
