import { Link } from '../ui/Link';
import { useBumpUrgentTasksWithSoundAndNotification } from '../../hooks/urgent';
import { StandardLayout } from '../layouts/StandardLayout';
import s from './PlanPage.module.css';
import { AppBar } from '../AppBar';
import { ProjectId } from '../../types/project';
import { PlanPageContents } from './plan/PlanPageContents';

export interface PlanPageProps {
  projectId?: ProjectId | null
}

export default function PlanPage({ projectId = null }: PlanPageProps) {
  useBumpUrgentTasksWithSoundAndNotification();

  return (
    <StandardLayout header={<AppBar />} innerClassName={s.page}>
      <nav>
        <Link href='/app'>
          Back to focusing
        </Link>
        {' | '}
        <Link href='/app/connections'>
          Manage connections
        </Link>
      </nav>
      <PlanPageContents projectId={projectId ?? null} />
    </StandardLayout>
  )
}
