import { Link } from '../ui/Link';

export function Index() {
  return (
    <div className="t-fullheight">
      <div>
        <h1>Welcome to Trickle!</h1>
        <div>
          A web app to help you prioritize your tasks and focus on one thing at
          a time.
        </div>
        &nbsp;
        <div>
          <strong>
            <Link href="/app">Get started</Link>
          </strong>
        </div>
      </div>
      <footer>
        <span>
          Built by <a href="https://danmercer.net">Dan Mercer</a>. Styled with{' '}
          <a href="https://techstyle.danmercer.net">
            <code>techstyle.css</code>
          </a>
          .
        </span>
        <span>
          {' '}
          View the source{' '}
          <Link href="https://github.com/drmercer/trickle" target="_blank">
            on GitHub
          </Link>
          .
        </span>
      </footer>
    </div>
  );
}
