import { Navigate } from 'react-router-dom';
import { ShieldPlus } from 'lucide-react';
import { LoginForm } from '../features/auth/components/LoginForm';
import { useAuthStore } from '../lib/store/authStore';

export function Login() {
  const signedIn = useAuthStore(state => state.isAuthenticated);
  if (signedIn) return <Navigate to="/dashboard" replace/>;
  return <main className="grid min-h-dvh place-items-center bg-[#f7f9f6] p-4 text-[#193832]">
    <section className="w-full max-w-md overflow-hidden rounded-xl border border-[#dce5df] bg-white shadow-sm">
      <header className="flex items-center gap-3 bg-[#173f34] px-7 py-5 text-2xl font-semibold tracking-tight text-white"><ShieldPlus size={27}/>SnapTuki</header>
      <div className="p-7"><h1 className="mb-6 text-3xl font-semibold tracking-tight">Staff sign-in</h1><LoginForm/></div>
    </section>
  </main>;
}
