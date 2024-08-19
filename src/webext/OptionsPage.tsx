import { useEffect, useState } from 'react';
import { ExtensionSettings, makeCallAsTrickle, PageRules } from './shared';

export function OptionsPage() {
  const [settings, setSettings] = useState<ExtensionSettings>();
  useEffect(() => {
    (async () => {
      setSettings(await makeCallAsTrickle('GetSettings', {}));
    })();
  }, []);

  async function addNewRule() {
    if (!settings) return;
    const newRules = [...(settings.rules ?? []), { tag: '', allowedUrls: [] }];
    await makeCallAsTrickle('SetPageRules', { rules: newRules });
    setSettings({ ...settings, rules: newRules });
  }

  async function replaceRule(index: number, rule: PageRules) {
    if (!settings) return;
    const newRules = [...settings.rules];
    newRules[index] = rule;
    await makeCallAsTrickle('SetPageRules', { rules: newRules });
    setSettings({ ...settings, rules: newRules });
  }

  async function deleteRule(index: number) {
    if (!settings) return;
    const newRules = [...settings.rules];
    newRules.splice(index, 1);
    await makeCallAsTrickle('SetPageRules', { rules: newRules });
    setSettings({ ...settings, rules: newRules });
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
          <li key={i}>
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
