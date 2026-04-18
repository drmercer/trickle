import { useState } from 'react';
import { useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useTaskStore } from '../../db/hooks/taskstore';
import type { ProjectId } from '../../types/project';
import type { ExtensionWithState } from '../providers/ExtensionsProvider';
import { DEFAULT_RULES } from '../../fn/task/priority';

interface ConfigureRulesProps {
  extension: ExtensionWithState;
  onDone: () => void;
}

export function ConfigureRules({ extension, onDone }: ConfigureRulesProps) {
  const taskStore = useTaskStore();
  const updateRules = useMutation(api.extensions.updateRules);
  const [rules, setRules] = useState(
    extension.record.externalEventRules || DEFAULT_RULES,
  );

  const manifest = extension.state.manifest;

  const handleSave = async (newRules: typeof rules) => {
    setRules(newRules);
    try {
      await updateRules({ id: extension.record._id, rules: newRules });
    } catch (err) {
      console.error('Failed to update rules:', err);
    }
  };

  const addRule = () => {
    handleSave([
      ...rules,
      {
        regex: '',
        output: '',
        projectId: null,
        priority: 'plater',
      },
    ]);
  };

  const deleteRule = (index: number) => {
    handleSave(rules.filter((_, i) => i !== index));
  };

  const moveRule = (index: number, direction: -1 | 1) => {
    const newRules = [...rules];
    const temp = newRules[index];
    newRules[index] = newRules[index + direction];
    newRules[index + direction] = temp;
    handleSave(newRules);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <h2>
          Configure rules for {manifest?.title || extension.record.url.url}
        </h2>
        <Button onClick={onDone}>Done</Button>
      </div>

      {manifest?.externalEvents?.examples && (
        <>
          <h3>Example events:</h3>
          <ul>
            {manifest.externalEvents.examples.map(
              (example: string, i: number) => (
                <li key={i}>{example}</li>
              ),
            )}
          </ul>
        </>
      )}

      <h3>Rules:</h3>
      {rules.map((rule, index) => (
        <div
          key={index}
          className="t-card"
          style={{ marginBottom: '1rem', padding: '1rem' }}
        >
          <div
            style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}
          >
            <Input
              placeholder="Regex"
              value={rule.regex}
              onInput={(v) => {
                const newRules = [...rules];
                newRules[index] = { ...rule, regex: v };
                handleSave(newRules);
              }}
            />
            <Input
              placeholder="Output template (e.g. \0)"
              value={rule.output}
              onInput={(v) => {
                const newRules = [...rules];
                newRules[index] = { ...rule, output: v };
                handleSave(newRules);
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <select
              value={rule.projectId || ''}
              onChange={(e) => {
                const target = e.target as HTMLSelectElement;
                const newRules = [...rules];
                newRules[index] = {
                  ...rule,
                  projectId: (target.value || null) as ProjectId | null,
                };
                handleSave(newRules);
              }}
            >
              <option value="">My Day</option>
              {taskStore.projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title}
                </option>
              ))}
            </select>
            <select
              value={rule.priority}
              onChange={(e) => {
                const target = e.target as HTMLSelectElement;
                const newRules = [...rules];
                newRules[index] = { ...rule, priority: target.value };
                handleSave(newRules);
              }}
            >
              <option value="next">Do next</option>
              <option value="pnext">Sort next</option>
              <option value="plater">Sort later</option>
              <option value="later">Do later</option>
            </select>
            <Button onClick={() => deleteRule(index)}>Delete</Button>
            <Button disabled={index === 0} onClick={() => moveRule(index, -1)}>
              ↑
            </Button>
            <Button
              disabled={index === rules.length - 1}
              onClick={() => moveRule(index, 1)}
            >
              ↓
            </Button>
          </div>
        </div>
      ))}
      <Button onClick={addRule}>Add rule</Button>
    </div>
  );
}
