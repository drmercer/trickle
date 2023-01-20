import { useAuthedUser } from '../hooks/auth';
import s from './AppBar.module.css';
import { Link } from './ui/Link';

export interface AppBarProps {
  // nothing here yet
}

export function AppBar({ }: AppBarProps) {
  const { user } = useAuthedUser();

  return <header className={s.AppBar}>
    <strong className={s.title}>Trickle</strong>
    <span>
      <Link className={s.link} href='https://todoist.com/add?project_id=2301528574' target='_blank'>💬</Link>
      <Link className={s.link} href='/app/user'>{user.email ?? 'unknown user'}</Link>
    </span>
  </header>
}
