import { Link } from "./ui/Link";
import svg from '../svg/layered-waves-haikei.svg';
import Image from "next/image";
import s from './Index.module.css';

export function Index() {
  return <div className={s.Index}>
    {/* Above the fold */}
    <div className={s.above}>
      {/* Background: waves */}
      <Image
        fill
        className={s.img}
        src={svg}
        alt="Background image: ocean waves" />
      {/* Page contents */}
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
