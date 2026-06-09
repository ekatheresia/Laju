'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Dumbbell, Utensils, Moon, Scale, Trophy,
  Camera, Clock, BarChart2, Settings, Menu, X, Zap
} from 'lucide-react';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/exercise', label: 'Exercise', icon: Dumbbell },
  { href: '/nutrition', label: 'Nutrition', icon: Utensils },
  { href: '/sleep', label: 'Sleep', icon: Moon },
  { href: '/weight', label: 'Weight & Body', icon: Scale },
  { href: '/goals', label: 'Goals & Races', icon: Trophy },
  { href: '/analysis', label: 'Analysis', icon: BarChart2 },
  { href: '/scan', label: 'Scan / Upload', icon: Camera },
  { href: '/history', label: 'History', icon: Clock },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const NavContent = () => (
    <nav className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-700">
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-blue-500">
          <Zap size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-100">FitTrack</h1>
          <p className="text-xs text-slate-400">Pro Dashboard</p>
        </div>
      </div>
      <ul className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    : 'text-slate-400 hover:bg-slate-700 hover:text-slate-100'
                }`}
              >
                <Icon size={18} className={active ? 'text-blue-400' : ''} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="px-4 py-3 border-t border-slate-700">
        <p className="text-xs text-slate-500">© 2024 FitTrack</p>
      </div>
    </nav>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="hidden lg:flex w-56 flex-shrink-0 flex-col h-screen bg-slate-900 border-r border-slate-700 sticky top-0">
        <NavContent />
      </aside>

      {/* Mobile toggle */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-56 h-full bg-slate-900 border-r border-slate-700">
            <NavContent />
          </aside>
        </div>
      )}
    </>
  );
}
