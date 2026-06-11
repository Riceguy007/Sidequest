'use client';
import { useRouter, usePathname } from 'next/navigation';
import { Map, Trophy, User, Plus } from 'lucide-react';

const navItems = [
  { icon: Map, label: 'Map', href: '/map' },
  { icon: Trophy, label: 'Ranks', href: '/leaderboard' },
  { icon: User, label: 'Profile', href: '/profile' },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999]">
      <nav className="flex items-center gap-2 bg-gray-900/80 backdrop-blur-2xl border border-white/10 rounded-full px-3 py-2 shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
        {navItems.map(({ icon: Icon, label, href }) => {
          const active = pathname === href;
          return (
            <button
              key={href}
              onClick={() => router.push(href)}
              className={`flex flex-col items-center gap-1 px-5 py-2.5 rounded-full transition-all duration-200 ${
                active
                  ? 'bg-white text-black'
                  : 'text-gray-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <Icon size={18} strokeWidth={active ? 2.5 : 1.8} />
              <span className="text-[9px] font-bold uppercase tracking-widest">{label}</span>
            </button>
          );
        })}

        <div className="w-px h-8 bg-white/10 mx-1" />

        <button
          onClick={() => router.push('/orders/new')}
          className="flex flex-col items-center gap-1 px-5 py-2.5 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 text-white hover:from-purple-500 hover:to-indigo-500 transition-all duration-200 shadow-lg shadow-purple-900/50"
        >
          <Plus size={18} strokeWidth={2.5} />
          <span className="text-[9px] font-bold uppercase tracking-widest">New</span>
        </button>
      </nav>
    </div>
  );
}
