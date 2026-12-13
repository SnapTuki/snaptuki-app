import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function DirectoryTable<T>({ rows, columns, rowKey, page, setPage }: {
  rows: T[]; columns: { label: string; render: (row: T) => ReactNode }[]; rowKey: (row: T) => string;
  page: number; setPage: (page: number) => void;
}) {
  const size = 25;
  const pages = Math.ceil(rows.length / size);
  const current = Math.min(page, pages);
  const start = (current - 1) * size;
  if (!rows.length) return <p className="tc-empty">No matching records.</p>;
  return <><table className="portal-records"><thead><tr>{columns.map(c => <th key={c.label} scope="col">{c.label}</th>)}</tr></thead>
    <tbody>{rows.slice(start, start + size).map(row => <tr key={rowKey(row)}>{columns.map((c, i) => <td data-label={i ? c.label : undefined} key={c.label}>{c.render(row)}</td>)}</tr>)}</tbody>
  </table><footer className="tc-pagination"><span>{start + 1}–{Math.min(start + size, rows.length)} of {rows.length}</span>
    <div><button className="tc-icon" aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)}><ChevronLeft size={16}/></button>
      Page {current} of {pages}<button className="tc-icon" aria-label="Next page" disabled={current === pages} onClick={() => setPage(current + 1)}><ChevronRight size={16}/></button></div></footer></>;
}

export function DirectoryMetrics({ metrics }: { metrics: [string, number][] }) {
  return <div className="portal-metrics">{metrics.map(([label, count]) => <div key={label}><strong>{count}</strong><span>{label}</span></div>)}</div>;
}

export function PersonLabel({ first, last, detail }: { first: string; last: string; detail?: string }) {
  return <><i aria-hidden="true">{first[0]}{last[0]}</i><span>{first} {last}{detail && <small>{detail}</small>}</span></>;
}
