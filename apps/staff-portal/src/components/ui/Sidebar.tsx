import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ClipboardCheck, HeartPulse, LogOut, Menu, Settings, ShieldPlus, Users, X } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '../../lib/store/authStore';
import { gql, type TypedDocumentNode } from '@apollo/client';
import { useQuery } from '@apollo/client/react';

const items = [
  { path: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { path: '/dashboard/tasks', label: 'Task Center', icon: ClipboardCheck },
  { path: '/dashboard/residents', label: 'Residents', icon: HeartPulse },
  { path: '/dashboard/caregivers', label: 'Caregivers', icon: Users },
  { path: '/dashboard/settings', label: 'Settings', icon: Settings },
];

const GET_STAFF_NAME: TypedDocumentNode<{ caregiverById: { firstName: string; lastName: string; role: string } | null }, { id: string }> = gql`
  query GetStaffName($id: String!) {
    caregiverById(id: $id) { firstName lastName role }
  }
`;

export function Sidebar() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [open, setOpen] = useState(false);
  const { data } = useQuery(GET_STAFF_NAME, {
    variables: { id: user?.userId ?? '' }, skip: !user?.userId, fetchPolicy: 'cache-and-network',
  });
  const staff = data?.caregiverById;
  const name = staff ? [staff.firstName, staff.lastName].filter(Boolean).join(' ') : 'Staff member';
  const role = user?.roles?.[0]?.toLowerCase().replaceAll('_', ' ');
  return <aside className="relative z-10 shrink-0 border-b border-[#dce5df] bg-white text-[#254837] lg:flex lg:w-52 lg:flex-col lg:border-r lg:border-b-0 xl:w-56">
    <div className="flex items-center justify-between px-5 py-3 lg:px-6 lg:py-7">
      <div className="flex items-center gap-2.5"><span className="grid size-9 place-content-center rounded-lg bg-[#1b5844] text-white"><ShieldPlus size={23}/></span>
        <span className="text-[23px] font-semibold tracking-[-.065em]">SnapTuki</span></div>
      <button aria-expanded={open} aria-controls="staff-navigation" aria-label="Staff navigation menu" className="rounded-md p-2 lg:hidden" onClick={() => setOpen(!open)}>{open ? <X size={20}/> : <Menu size={20}/>}</button>
    </div>
    <div id="staff-navigation" className={(open ? 'flex' : 'hidden') + ' absolute inset-x-0 top-full flex-col border-b border-[#dce5df] bg-white shadow-sm lg:static lg:flex lg:flex-1 lg:border-0 lg:shadow-none'}>
      <nav aria-label="Staff portal" className="space-y-1 px-3 py-3 lg:pt-4">{items.map(({ path, label, icon: Icon }) =>
        <NavLink key={path} to={path} end={path === '/dashboard'} onClick={() => setOpen(false)} className={({ isActive }) =>
          'flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium ' + (isActive ? 'bg-[#e6f0e9] text-[#18553f]' : 'text-[#576a60] hover:bg-slate-50')}>
          <Icon size={18}/>{label}</NavLink>)}</nav>
      <div className="mt-auto border-t border-[#e0e8e1] p-4"><div className="flex items-center gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#e6ece2] text-xs font-semibold">{staff ? (staff.firstName[0] ?? '') + (staff.lastName[0] ?? '') : <Users size={15}/>}</span>
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{name}</p><p className="text-xs text-[#56685d] capitalize">{role === 'coordinator' ? 'Care coordinator' : role}</p></div>
        <button aria-label="Log out" title="Log out" className="rounded-md p-1.5 hover:bg-slate-100" onClick={() => { logout(); navigate('/login', { replace: true }); }}><LogOut size={16}/></button>
      </div></div>
    </div>
  </aside>;
}
