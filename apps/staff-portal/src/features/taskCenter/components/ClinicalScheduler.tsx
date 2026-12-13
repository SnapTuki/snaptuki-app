import { DateTimePicker } from './DateTimePicker';

export function ClinicalScheduler({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  function chooseDay(offset: number) {
    const now = new Date();
    const target = new Date(now);
    target.setDate(target.getDate() + offset);
    const date = new Date(value);
    date.setFullYear(target.getFullYear(), target.getMonth(), target.getDate());
    onChange(new Date(Math.max(+date, now.getTime() + 60000)).toISOString());
  }
  return <div><div className="mb-2 flex gap-2">{['Today', 'Tomorrow'].map((day, offset) =>
    <button type="button" className="rounded border border-slate-300 px-3 py-1 text-xs" key={day} onClick={() => chooseDay(offset)}>{day}</button>)}</div>
    <DateTimePicker value={value} onChange={onChange}/></div>;
}
