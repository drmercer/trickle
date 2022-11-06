import Head from 'next/head';
import { useRouter } from 'next/router';
import { randomWorkspaceId } from '../src/utils/id';
import styles from '../styles/Home.module.css';

export default function Home() {
  const router = useRouter();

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
