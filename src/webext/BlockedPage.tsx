import { useEffect, useState } from 'react';
import { type BlockedPageData, makeCallFromIframeToWebext } from './shared';
import { Card } from '../components/ui/Card';
import s from './BlockedPage.module.css';

export function BlockedPage() {
  const [data, setData] = useState<BlockedPageData | null>(null);
  useEffect(() => {
    console.log('Getting data');
    makeCallFromIframeToWebext('GetBlockedPage', {}).then((data) => {
      console.log('Got data', data);
      setData(data);
    });
  }, []);

  return (
    <main className={s.main}>
      <Card>
        <p>This page is irrelevant to your current task</p>
        {data ? (
          <div>
            <p>
              URL: <code>{data.url}</code>
            </p>
            <p>
              Current task: <strong>{data.task?.text}</strong>
            </p>
            <p>
              Your task needs to have one of these tags:{' '}
              <code>{data.requiredTags.join(', ')}</code>
            </p>
          </div>
        ) : (
          <div>Loading...</div>
        )}
      </Card>
    </main>
  );
}
