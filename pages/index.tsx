import Head from 'next/head';
import { useRouter } from 'next/router';
import { randomProjectId } from '../src/utils/id';
import styles from '../styles/Home.module.css';

export default function Home() {
  const router = useRouter();

  function createNewProject() {
    router.push('/project/' + randomProjectId());
  }

  return (
    <div className={styles.container}>
      <Head>
        <title>Convex starter</title>
        <meta name="description" content="Convex starter site" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <h1>Welcome to work-queue</h1>
      <p>Click the button below to create a new project</p>
      <button onClick={createNewProject}>New Project</button>
    </div>
  )
}
