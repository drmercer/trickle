import { Link } from "./ui/Link";
import svg from '../svg/layered-waves-haikei.svg';
import Image from "next/image";

export function Index() {
  return <div style={{ textAlign: 'center' }}>
    {/* Above the fold */}
    <div style={{ position: 'relative', minHeight: '100vh', padding: '20vmin' }}>
      {/* Background: waves */}
      <Image
        fill
        style={{ objectFit: 'cover', zIndex: -1 }}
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
    <div style={{ padding: 1, backgroundColor: 'var(--color-accent)', color: 'var(--color-bg)' }}>
      <p>Built by Dan Mercer</p>
    </div>
  </div>
}
