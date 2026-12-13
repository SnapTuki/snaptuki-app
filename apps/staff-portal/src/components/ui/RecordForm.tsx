import { useState, type FormEvent, type ReactNode } from 'react';

export type FormValues = Record<string, string>;
export type FormField = {
  name: string; label: string; type?: 'text' | 'email' | 'password' | 'date' | 'tel';
  options?: readonly string[]; initial?: string; optional?: boolean; minLength?: number; max?: string; autoComplete?: string;
};
export function RecordForm({ fields, submitLabel = 'Save changes', onSave, onSaved, children }: {
  fields: FormField[]; submitLabel?: string; onSave: (values: FormValues) => Promise<unknown>; onSaved: () => void; children?: ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const values: FormValues = {};
    const data = new FormData(event.currentTarget);
    for (const { name, type } of fields) {
      const value = String(data.get(name) ?? '');
      values[name] = type === 'password' ? value : value.trim();
    }
    setBusy(true); setError('');
    try { await onSave(values); onSaved(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to save changes.'); }
    finally { setBusy(false); }
  }
  return <form className="portal-form" onSubmit={submit}><fieldset disabled={busy}>
    {fields.map(field => <label key={field.name}>{field.label}{field.optional && ' (optional)'}
      {field.options ? <select name={field.name} defaultValue={field.initial ?? field.options[0]} required={!field.optional}>
        {field.options.map(value => <option value={value} key={value}>{value.charAt(0) + value.slice(1).toLowerCase().replaceAll('_', ' ')}</option>)}</select> :
        <input type={field.type ?? 'text'} name={field.name} required={!field.optional} defaultValue={field.initial} minLength={field.minLength} max={field.max} autoComplete={field.autoComplete}/>}</label>)}
    {children}{error && <p role="alert" className="portal-error">{error}</p>}
    <button className="portal-primary" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
  </fieldset></form>;
}
