import { Link } from '../ui/Link';
import { useBumpUrgentTasksWithSoundAndNotification } from '../../hooks/urgent';
import { StandardLayout } from '../layouts/StandardLayout';
import { AppBar } from '../AppBar';
import { PlanPageContents } from './plan/PlanPageContents';

export default function PlanPage() {
  useBumpUrgentTasksWithSoundAndNotification();

  return (
    <StandardLayout header={<AppBar />}>
      <nav>
        <Link href="/app">Back to focusing</Link>
        {' | '}
        <Link href="/app/connections">Manage connections</Link>
      </nav>
      <PlanPageContents />
    </StandardLayout>
  );
}
