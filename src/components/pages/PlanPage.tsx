import { Link } from '../ui/Link';
import { useBumpUrgentTasksWithSoundAndNotification } from '../../hooks/urgent';
import { AppBar } from '../AppBar';
import { PlanPageContents } from './plan/PlanPageContents';

export default function PlanPage() {
  useBumpUrgentTasksWithSoundAndNotification();

  return (
    <div>
      <AppBar />
      <nav>
        <Link href="/app">Back to focusing</Link>
        {' | '}
        <Link href="/app/connections">Manage connections</Link>
      </nav>
      <PlanPageContents />
    </div>
  );
}
