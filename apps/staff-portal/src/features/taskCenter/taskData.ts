import type { TaskSummary } from './graphql/queries';

export type Period = 'Today' | 'Tomorrow' | 'Both days';
export type Schedule = { today: TaskSummary[]; tomorrow: TaskSummary[] };
export type Attention = '' | 'Upcoming' | 'Overdue' | 'Completed';
export type Sort = 'Earliest due' | 'Latest due' | 'Highest priority' | 'Task name';
export type Filters = { search: string; caregiver: string; resident: string; priority: string; status: string; attention: Attention };
export const emptyFilters: Filters = { search: '', caregiver: '', resident: '', priority: '', status: '', attention: '' };
export const priorities = ['LOW', 'NORMAL', 'HIGH', 'CRITICAL'];
export const periods: Period[] = ['Today', 'Tomorrow', 'Both days'];
export const sorts: Sort[] = ['Earliest due', 'Latest due', 'Highest priority', 'Task name'];

export const timeFormat = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export const dayFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
export const fullDayFormat = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
export function label(value: string) {
  return value.charAt(0) + value.slice(1).toLowerCase().replaceAll('_', ' ');
}
export function personName(person: { firstName: string; lastName: string } | null) {
  return person ? [person.firstName, person.lastName].filter(Boolean).join(' ') : 'Not specified';
}
export const isOpen = (task: TaskSummary) => !['COMPLETED', 'CANCELLED', 'MISSED'].includes(task.status);
export const isUpcoming = (task: TaskSummary, now: number) => isOpen(task) && task.status !== 'OVERDUE' && Date.parse(task.dueTime) > now;

export function periodTasks(schedule: Schedule, period: Period) {
  if (period === 'Today') return schedule.today;
  if (period === 'Tomorrow') return schedule.tomorrow;
  return [...schedule.today, ...schedule.tomorrow];
}
export function peopleOptions(tasks: TaskSummary[], role: 'caregiver' | 'resident') {
  const people = new Map<string, string>();
  for (const task of tasks) {
    const person = role === 'caregiver' ? task.assignedToCaregiver : task.assignedToResident;
    if (person) people.set('id' in person ? person.id : person.residentId, personName(person));
  }
  return [...people].sort((a, b) => a[1].localeCompare(b[1]));
}
export function filterTasks(tasks: TaskSummary[], filters: Filters, sort: Sort, now: number) {
  const term = filters.search.trim().toLocaleLowerCase();
  const result = tasks.filter(task => {
    if (filters.status && task.status !== filters.status) return false;
    if (filters.priority && task.priority !== filters.priority) return false;
    if (filters.caregiver && task.assignedToCaregiver?.id !== filters.caregiver) return false;
    if (filters.resident && task.assignedToResident?.residentId !== filters.resident) return false;
    if (filters.attention === 'Upcoming' && !isUpcoming(task, now)) return false;
    if (filters.attention === 'Overdue' && task.status !== 'OVERDUE') return false;
    if (filters.attention === 'Completed' && task.status !== 'COMPLETED') return false;
    return !term || [task.title, task.id, personName(task.assignedToCaregiver), personName(task.assignedToResident)]
      .some(value => value.toLocaleLowerCase().includes(term));
  });
  return result.sort((a, b) => {
    if (sort === 'Task name') return a.title.localeCompare(b.title) || a.id.localeCompare(b.id);
    if (sort === 'Highest priority') {
      const difference = priorities.indexOf(b.priority) - priorities.indexOf(a.priority);
      if (difference) return difference;
    }
    const due = Date.parse(a.dueTime) - Date.parse(b.dueTime);
    return (sort === 'Latest due' ? -due : due) || a.id.localeCompare(b.id);
  });
}
