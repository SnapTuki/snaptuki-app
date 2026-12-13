import { Outlet } from 'react-router-dom';
import { Sidebar } from '../ui/Sidebar';

export function DashboardLayout() {
  return <div className="flex h-dvh flex-col bg-[#f7f9f6] font-sans text-slate-900 lg:flex-row">
    <Sidebar/>
    <main className="min-w-0 flex-1 overflow-y-auto px-4 py-5 sm:px-7 lg:px-8 lg:py-8 xl:px-10"><Outlet/></main>
  </div>;
}
