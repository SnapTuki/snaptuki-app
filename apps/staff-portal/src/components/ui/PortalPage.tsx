import type { ReactNode } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import '../../features/taskCenter/taskCenter.css';
import './portal.css';

export function PortalPage({ title, context, action, children }: { title: string; context?: ReactNode; action?: ReactNode; children: ReactNode }) {
  return <div className="tc portal"><header className="tc-header"><div>{context && <div className="tc-date">{context}</div>}<h1>{title}</h1></div>{action}</header>{children}</div>;
}

export function ProfileFacts({ entries }: { entries: [string, ReactNode][] }) {
  return <dl className="portal-facts">{entries.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value || 'Not recorded'}</dd></div>)}</dl>;
}

export function QueryState({ loading, error, retry, empty }: { loading?: boolean; error?: Error; retry?: () => void; empty?: string }) {
  if (error) return <div role="alert" className="tc-empty"><h3>Unable to load records</h3><p>{error.message}</p>{retry && <button className="tc-control" onClick={retry}><RefreshCw size={14}/>Try again</button>}</div>;
  if (loading) return <p role="status" className="tc-empty">Loading records…</p>;
  return <p className="tc-empty">{empty || 'No records found.'}</p>;
}

export function DirectorySearch({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  return <label className="tc-search"><Search size={16}/><input type="search" aria-label={label} placeholder={label} value={value} onChange={event => onChange(event.target.value)}/></label>;
}
