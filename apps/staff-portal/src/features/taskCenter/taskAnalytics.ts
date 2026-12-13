import type { TaskSummary } from './graphql/queries';
import { dayFormat, isOpen, personName, timeFormat } from './taskData.ts';

export function summarize(tasks: TaskSummary[]) {
  const statuses = new Map<string, number>();
  const caregivers = new Map<string, { id: string; name: string; total: number; open: number }>();
  let open = 0;
  let first = Infinity;
  let last = -Infinity;
  for (const task of tasks) {
    const outstanding = isOpen(task);
    const date = Date.parse(task.dueTime);
    first = Math.min(first, date);
    last = Math.max(last, date);
    statuses.set(task.status, (statuses.get(task.status) ?? 0) + 1);
    const person = task.assignedToCaregiver;
    const id = person?.id ?? '';
    const entry = caregivers.get(id) ?? { id, name: person ? personName(person) : 'Unassigned', total: 0, open: 0 };
    entry.total++;
    if (outstanding) { open++; entry.open++; }
    caregivers.set(id, entry);
  }
  const buckets: { start: number; day: string; time: string; count: number }[] = [];
  if (tasks.length) {
    const start = new Date(first);
    start.setHours(0, 0, 0, 0);
    const end = new Date(last);
    end.setHours(24, 0, 0, 0);
    const byStart = new Map<number, number>();
    for (const task of tasks) {
      const bucket = new Date(task.dueTime);
      bucket.setHours(Math.floor(bucket.getHours() / 6) * 6, 0, 0, 0);
      byStart.set(+bucket, (byStart.get(+bucket) ?? 0) + 1);
    }
    for (const date = start; date < end; date.setHours(date.getHours() + 6)) {
      buckets.push({ start: +date, day: dayFormat.format(date), time: timeFormat.format(date), count: byStart.get(+date) ?? 0 });
    }
  }
  const completed = statuses.get('COMPLETED') ?? 0;
  return { total: tasks.length, completed, open, overdue: statuses.get('OVERDUE') ?? 0, cancelled: statuses.get('CANCELLED') ?? 0,
    rate: tasks.length ? Math.round(completed / tasks.length * 100) : null,
    statuses: [...statuses].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
    caregivers: [...caregivers.values()].sort((a, b) => b.total - a.total || a.name.localeCompare(b.name)), buckets };
}
export type Summary = ReturnType<typeof summarize>;
