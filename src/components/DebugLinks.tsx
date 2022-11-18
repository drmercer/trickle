import { Link } from "./pres/Link";

export function DebugLinks() {
  return <>
    <Link href='https://todoist.com/add?project_id=2301528574' target='_blank'>Feedback</Link>
    &nbsp;|&nbsp;
    <Link href='https://github.com/drmercer/trickle' target='_blank'>GitHub</Link>
    &nbsp;|&nbsp;
    <Link href='https://vercel.com/drmercer/trickle/deployments' target='_blank'>Vercel</Link>
  </>
}
