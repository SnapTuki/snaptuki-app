import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function SidePanel({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return <dialog ref={ref} aria-modal="true" aria-label={title} onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === ref.current) onClose(); }}
    className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-slate-800 backdrop:bg-slate-900/35">
    <section className="ml-auto flex h-full w-full max-w-xl flex-col bg-white shadow-xl">
      <header className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4">
        <h2 className="text-xl font-semibold tracking-tight text-[#193832]">{title}</h2>
        <button type="button" onClick={onClose} aria-label={'Close ' + title.toLowerCase()} className="rounded-md p-2 hover:bg-slate-100"><X size={18}/></button>
      </header>{children}
    </section>
  </dialog>;
}
