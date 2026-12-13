import { label } from '../taskData';

export function TaskBadge({ status }: { status: string }) {
  return <span className="tc-badge" data-status={status}><i aria-hidden="true" />{label(status)}</span>;
}
