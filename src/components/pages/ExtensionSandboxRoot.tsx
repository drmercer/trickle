import React, { useState, useEffect, useRef } from 'react';
import { validateExtensionUrl } from '../../fn/extensionfns';

export default function ExtensionSandboxRoot() {
  const [iframeUrl, setIframeUrl] = useState('');
  const [events, setEvents] = useState<Array<{ name: string; data: any }>>([]);
  const [iframeKey, setIframeKey] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const validatedUrl = validateExtensionUrl(iframeUrl).url ?? '';

  const handleUrlChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setIframeUrl((event.target as HTMLInputElement).value);
  };

  const handleReloadIframe = () => {
    setIframeKey((prevKey) => prevKey + 1);
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.source === iframeRef.current?.contentWindow) {
        setEvents((prevEvents) => [
          ...prevEvents,
          {
            name: 'Message from extension',
            data: event.data,
          },
        ]);
      }
    };

    window.addEventListener('message', handleMessage);

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  return (
    <div className="t-sidebyside">
      <section className="t-card">
        <h2>Extension</h2>
        <div>
          <input
            type="url"
            value={iframeUrl}
            onChange={handleUrlChange}
            placeholder="Enter extension URL"
          />
        </div>
        {iframeUrl && (
          <iframe
            ref={iframeRef}
            key={iframeKey}
            src={validatedUrl}
            style={{ width: '100%', height: '400px', border: '1px solid #ccc' }}
            title="Extension Sandbox"
          />
        )}
      </section>

      <section className="t-card">
        <h2>Output</h2>
        {events.map((event, index) => (
          <details key={index}>
            <summary>{event.name}</summary>
            <pre>{JSON.stringify(event.data, null, 2)}</pre>
          </details>
        ))}
      </section>

      <section className="t-card">
        <h2>Input</h2>
        <button onClick={handleReloadIframe}>Reload Extension</button>
      </section>
    </div>
  );
}
