import { useAuthedUser } from '../hooks/auth';
import s from './AppBar.module.css';

export interface AppBarProps {
  // nothing here yet
}

export function AppBar({ }: AppBarProps) {
  const { user } = useAuthedUser();

  return <header className={s.AppBar}>
    <strong className={s.title}>Trickle</strong>
    <span>{user.email ?? 'unknown user'}</span>
  </header>
}
