import { CalendarClock, ChevronLeft, ChevronRight, Flag, UserRound } from 'lucide-react';
import type { TaskSummary } from '../graphql/queries';
import { dayFormat, isUpcoming, label, personName, timeFormat } from '../taskData';
import { TaskBadge } from './TaskBadge';

const pageSize = 20;
export function TaskList({ tasks, now, page, onPage, onOpen }: {
  tasks: TaskSummary[]; now: number; page: number; onPage: (value: number) => void; onOpen: (id: string) => void;
}) {
  const pageCount = Math.ceil(tasks.length / pageSize);
  const current = Math.min(page, pageCount);
  const start = (current - 1) * pageSize;
  return <>
    <table className="tc-table">
      <caption className="sr-only">Care tasks with residents, caregivers, scheduled times, priorities and current statuses</caption>
      <thead><tr>{['Care task / Resident', 'Caregiver', 'Scheduled', 'Priority', 'Status', ''].map(item => <th scope="col" key={item}>{item}</th>)}</tr></thead>
      <tbody>{tasks.slice(start, start + pageSize).map(task => {
        const caregiver = task.assignedToCaregiver;
        const due = new Date(task.dueTime);
        return <tr key={task.id}>
          <td className="tc-task"><button type="button" onClick={() => onOpen(task.id)}>{task.title}</button>
            <small><UserRound size={12}/>{personName(task.assignedToResident)}</small></td>
          <td className="tc-person"><span className="tc-avatar" aria-hidden="true">{caregiver ? caregiver.firstName[0] + caregiver.lastName[0] : '–'}</span>
            <span>{personName(caregiver)}</span></td>
          <td className="tc-due"><time dateTime={task.dueTime}><b>{timeFormat.format(due)}</b><small>{dayFormat.format(due)}</small></time>
            {isUpcoming(task, now) && <span className="tc-upcoming" title="Upcoming care task"><CalendarClock size={13}/><span className="sr-only">Upcoming</span></span>}</td>
          <td className="tc-priority" data-priority={task.priority}><Flag size={13}/>{label(task.priority)}</td>
          <td className="tc-status"><TaskBadge status={task.status}/></td>
          <td className="tc-open"><button type="button" className="tc-icon" aria-label={'Open ' + task.title} onClick={() => onOpen(task.id)}><ChevronRight size={16}/></button></td>
        </tr>;
      })}</tbody>
    </table>
    <footer className="tc-pagination"><span>{start + 1}–{Math.min(start + pageSize, tasks.length)} of {tasks.length} tasks</span>
      <div><button className="tc-icon" aria-label="Previous page" disabled={current === 1} onClick={() => onPage(current - 1)}><ChevronLeft size={16}/></button>
        <span>Page {current} of {pageCount}</span><button className="tc-icon" aria-label="Next page" disabled={current === pageCount} onClick={() => onPage(current + 1)}><ChevronRight size={16}/></button></div>
    </footer>
  </>;
}
