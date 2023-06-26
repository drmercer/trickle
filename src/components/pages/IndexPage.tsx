import { Link } from "../ui/Link";
import s from './IndexPage.module.css';

export function Index() {
  return <div className={s.Index}>
    {/* Above the fold */}
    <div className={s.above}>
      <h1>
        Welcome to Trickle!
      </h1>
      <div>
        <Link href='/app'>
          Get started
        </Link>
      </div>


    </div>
    {/* Below the fold */}
    <div className={s.below}>
      Built by Dan Mercer
    </div>
  </div>
}
