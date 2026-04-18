if (Deno.args.length === 0) {
  console.log(`
Usage: trickle <subcommand>

Subcommands:
  cli: Serve an HTML page locally that you can install into Trickle as an extension.
  submit-event: Submit an "external event to Trickle.
`);
  Deno.exit(0);
}

const HOSTNAME = 'cli.trickle.localhost';
const PORT = 13370;

if (Deno.args[0] === 'cli') {
  // start a server that serves an HTML page with a WebSocket connection to communicate with Trickle extension
  // this allows the Deno process to handle/fire Trickle extension messages (see src/pages/docs/extensions.md)
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Trickle CLI</title>
</head>
<body>
  <p>Paste this URL into Trickle as an extension</p>
  <script>
    const referrerOrigin = document.referrer ? new URL(document.referrer).origin : null;
    let trickleOrigin = 'http://trickle.danmercer.net';
    if (['http://trickle.danmercer.net', 'http://trickle.localhost:4321'].includes(referrerOrigin)) {
      trickleOrigin = referrerOrigin;
    } else {
      console.warn('Unexpected referrer origin:', referrerOrigin);
    }
    const allowedMessageOrigins = [trickleOrigin, window.location.origin];

    const ws = new WebSocket('ws://' + location.host + '/extension/ws');
    ws.onopen = () => { console.log('WebSocket connected'); };
    ws.onclose = () => { console.warn('WebSocket disconnected'); };
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log('Received message from WebSocket:', data);
      if (window.parent !== window) {
        window.parent.postMessage(data, trickleOrigin);
      } else {
        console.warn('No parent window to post message to:', data);
      }
    };

    window.addEventListener('message', (e) => {
      if (allowedMessageOrigins.includes(e.origin)) {
        console.log('Received message from parent:', e.data);
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(e.data);
        } else {
          console.warn('WebSocket is not open. Cannot send message:', e.data);
        }
      }
    });
  </script>
</body>
</html>
`;

  let activeSocket: WebSocket | null = null;

  Deno.serve(
    {
      port: PORT,
      hostname: HOSTNAME,
      onListen() {
        console.log(`Extension URL: http://${HOSTNAME}:${PORT}/extension`);
      },
      onError(err) {
        console.error('Server error:', err);
      },
    },
    async (req: Request) => {
      const { pathname, hostname } = new URL(req.url);

      if (hostname !== HOSTNAME) {
        return new Response('Forbidden', { status: 403 });
      }
      if (pathname === '/extension') {
        return new Response(html, {
          headers: { 'content-type': 'text/html' },
        });
      }

      if (pathname === '/extension/ws') {
        const { socket, response } = Deno.upgradeWebSocket(req, {
          idleTimeout: 0, // disable idle timeout
        });
        activeSocket = socket;
        socket.onopen = () => {
          // send manifest
          socket.send(
            JSON.stringify({
              trickleAction: 'init',
              title: 'Trickle CLI',
              externalEvents: {
                examples: [
                  '<arbitrary text submitted via `trickle submit-event {text}` in the terminal>',
                ],
              },
            }),
          );
        };
        socket.onclose = () => {
          console.warn('WebSocket closed');
          activeSocket = null;
        };
        socket.onmessage = (e) => {
          // TODO handle events from Trickle
        };
        return response;
      }

      if (pathname === '/ipc/action') {
        if (req.method === 'POST') {
          const body = await req.json();
          if (activeSocket && activeSocket.readyState === WebSocket.OPEN) {
            activeSocket.send(JSON.stringify(body));
            console.log('Sent event to websocket!');
            return new Response('Event submitted', { status: 200 });
          } else {
            console.warn('No active WebSocket to send event to');
            return new Response('Event failed', { status: 500 });
          }
        }
        return new Response('Method not allowed', { status: 405 });
      }

      return new Response('Not found', { status: 404 });
    },
  );
}

if (Deno.args[0] === 'submit-event') {
  const eventData = {
    event: 'Hello from the CLI!',
    timestamp: Date.now(),
  };
  try {
    const response = await fetch(`http://${HOSTNAME}:${PORT}/ipc/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(eventData),
    });
    if (response.ok) {
      console.log('Event submitted to Trickle!');
    } else {
      console.error('Failed to submit event:', response.status);
    }
  } catch (error) {
    console.error('Error submitting event:', error);
  }
}
