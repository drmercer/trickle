import { useEffect, useState } from 'react';
import {
  type ExtensionSettings,
  makeCallFromIframeToWebext,
  type PageRules,
} from './shared';

export function OptionsPage() {
  const [settings, setSettings] = useState<ExtensionSettings>();
  useEffect(() => {
    (async () => {
      setSettings(await makeCallFromIframeToWebext('GetSettings', {}));
    })();
  }, []);

  async function addNewRule() {
    if (!settings) return;
    const newRules = [...settings.rules, { tag: '', allowedUrls: [] }];
    await makeCallFromIframeToWebext('SetPageRules', { rules: newRules });
    setSettings({ ...settings, rules: newRules });
  }

  async function replaceRule(index: number, rule: PageRules) {
    if (!settings) return;
    const newRules = [...settings.rules];
    newRules[index] = rule;
    await makeCallFromIframeToWebext('SetPageRules', { rules: newRules });
    setSettings({ ...settings, rules: newRules });
  }

  // we have to reset the react list item keys when we do deletes, because they keys are mostly index-based
  const [deletes, setDeletes] = useState(0);

  async function deleteRule(index: number) {
    if (!settings) return;
    const newRules = [...settings.rules];
    newRules.splice(index, 1);
    await makeCallFromIframeToWebext('SetPageRules', { rules: newRules });
    setSettings({ ...settings, rules: newRules });
    setDeletes((i) => i + 1);
  }

  async function saveNeverCloseUrls(neverCloseUrlsText: string) {
    const current = settings;
    if (!current) {
      return;
    }
    const neverCloseUrls = neverCloseUrlsText
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => !!l);
    await makeCallFromIframeToWebext('SetNeverCloseUrls', { neverCloseUrls });
    setSettings({ ...current, neverCloseUrls });
  }

  return (
    <div
      style={{
        padding: 20,
        maxWidth: 700,
        margin: '20px auto',
        background: '#ffffff44',
      }}
    >
      <h1>Trickle extension settings</h1>
      <h2>Restricted URLs</h2>
      <ul
        style={{
          listStyle: 'none',
          padding: 20,
          ['marginCollapse' as any]: 'block',
        }}
      >
        {settings?.rules.map((rule, i) => (
          <li key={`${i}_${deletes}`}>
            <PageRulesUi
              pageRules={rule}
              index={i}
              onChange={(updated) =>
                updated ? replaceRule(i, updated) : deleteRule(i)
              }
            />
          </li>
        ))}
      </ul>
      <div>
        <button onClick={addNewRule}>New rule</button>
      </div>
      <h2>Never close these URLs</h2>
      <div>
        {settings && (
          <textarea
            defaultValue={settings.neverCloseUrls.join('\n')}
            style={{
              padding: 10,
              maxWidth: '100%',
              minWidth: 100,
              ['fieldSizing' as any]: 'content',
              resize: 'none',
            }}
            placeholder="https://example.com"
            onInput={(e) => saveNeverCloseUrls(e.currentTarget.value)}
          ></textarea>
        )}
      </div>
    </div>
  );
}

function PageRulesUi({
  pageRules,
  onChange,
  index,
}: {
  pageRules: PageRules;
  onChange: (rules: PageRules | undefined) => void;
  index: number;
}) {
  return (
    <div style={{ marginBottom: 30 }}>
      <strong>Rule {index + 1}</strong>
      <label>
        <div>URL patterns:</div>
        <textarea
          defaultValue={pageRules.allowedUrls.join('\n')}
          style={{
            padding: 10,
            maxWidth: '100%',
            minWidth: 100,
            ['fieldSizing' as any]: 'content',
            resize: 'none',
          }}
          placeholder="https://example.com"
          onInput={(e) =>
            onChange({
              ...pageRules,
              allowedUrls: e.currentTarget.value.split('\n'),
            })
          }
        ></textarea>
      </label>
      <label>
        <div>Allowed for tag:</div>
        <input
          style={{
            maxWidth: '100%',
            minWidth: 50,
            ['fieldSizing' as any]: 'content',
            resize: 'none',
          }}
          pattern="\w+"
          defaultValue={pageRules.tag}
          onInput={(e) =>
            onChange({
              ...pageRules,
              tag: e.currentTarget.value,
            })
          }
        ></input>
      </label>
      <div>
        <button onClick={() => onChange(undefined)}>Delete</button>
      </div>
    </div>
  );
}
