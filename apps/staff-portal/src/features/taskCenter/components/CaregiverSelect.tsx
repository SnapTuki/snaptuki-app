import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { Search } from 'lucide-react';
import { SEARCH_CAREGIVERS } from '../graphql/queries';
import { personName } from '../taskData';

export type Caregiver = { id: string; firstName: string; lastName: string };
export function CaregiverSelect({ value, onChange, disabled, hideLabel = false }: {
  value: Caregiver | null; onChange: (value: Caregiver | null) => void; disabled?: boolean; hideLabel?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [term, setTerm] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setTerm(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);
  const { data, error, loading, refetch } = useQuery(SEARCH_CAREGIVERS, { variables: { search: term }, skip: !!value || !term, fetchPolicy: 'no-cache' });
  return <div className="text-sm">{!hideLabel && <p className="mb-1 font-medium">Assigned caregiver</p>}
    {value ? <div className="flex items-center justify-between gap-2 rounded-md border border-slate-300 p-2">{personName(value)}
      <button type="button" disabled={disabled} onClick={() => onChange(null)} className="text-teal-800 underline">Change</button></div> :
      <label className="flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2"><Search size={16}/>
        <input aria-label="Search caregiver" placeholder="Search caregivers…" className="w-full" disabled={disabled} value={query} onChange={e => setQuery(e.target.value)}/></label>}
    {!value && query.trim() && <div className="mt-1 max-h-40 overflow-auto rounded-md border border-slate-200">
      {term !== query.trim() || loading ? <p className="p-2" role="status">Searching…</p> : error ? <p role="alert" className="p-2">Couldn’t load caregivers. <button type="button" className="underline" onClick={() => void refetch().catch(() => undefined)}>Retry</button></p> :
        data?.caregiverList.length ? data.caregiverList.map(person => <button type="button" disabled={disabled} key={person.id}
          className="block w-full px-3 py-2 text-left hover:bg-teal-50" onClick={() => { onChange(person); setQuery(''); }}>{personName(person)}</button>) :
          <p className="p-2">No matching caregivers</p>}</div>}
  </div>;
}
