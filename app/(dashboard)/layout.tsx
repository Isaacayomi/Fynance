"use client"
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Home, 
  ArrowDownUp, 
  PieChart, 
  Wallet, 
  Receipt,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { name: 'Overview', href: '/', icon: Home },
  { name: 'Transactions', href: '/transactions', icon: ArrowDownUp },
  { name: 'Budgets', href: '/budgets', icon: PieChart },
  { name: 'Pots', href: '/pots', icon: Wallet },
  { name: 'Recurring Bills', href: '/recurring-bills', icon: Receipt },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isMinimized, setIsMinimized] = useState(false);

  return (
    <div className="flex h-screen bg-[var(--color-beige-bg)] overflow-hidden">
      {/* Desktop Sidebar */}
      <aside 
        className={cn(
          "hidden md:flex flex-col bg-[var(--color-primary-dark)] text-gray-300 transition-all duration-300 rounded-br-2xl",
          isMinimized ? "w-20" : "w-64"
        )}
      >
        <div className="p-8 font-bold text-white text-2xl tracking-tighter">
          {isMinimized ? "f" : "finance"}
        </div>
        
        <nav className="flex-1 px-4 space-y-1 mt-6">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "flex items-center px-4 py-4 rounded-xl transition-all font-semibold",
                  isActive 
                    ? "bg-white text-[var(--color-primary-dark)]" 
                    : "hover:text-white hover:bg-white/10"
                )}
              >
                <item.icon 
                  className={cn(
                    "flex-shrink-0 transition-colors", 
                    isActive ? "text-[var(--color-accent-green)]" : "text-gray-400"
                  )} 
                  size={20} 
                  strokeWidth={2.5}
                />
                {!isMinimized && (
                  <span className="ml-4 truncate">{item.name}</span>
                )}
                {/* Active indicator bar */}
                {isActive && !isMinimized && (
                   <div className="absolute left-0 w-1 h-10 bg-[var(--color-accent-green)] rounded-r-full" />
                )}
              </Link>
            )
          })}
        </nav>
        
        <div className="p-4">
          <button 
            onClick={() => setIsMinimized(!isMinimized)}
            className="flex items-center px-4 py-4 w-full text-gray-400 hover:text-white transition-colors"
          >
            {isMinimized ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
            {!isMinimized && <span className="ml-4 font-semibold">Minimize Menu</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-y-auto">
        <div className="p-6 md:p-10 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation (Visible only on small screens) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[var(--color-primary-dark)] text-gray-400 rounded-t-2xl z-50 pt-2 pb-6 px-4">
        <div className="flex justify-between items-center">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "flex flex-col items-center p-2 rounded-lg transition-all flex-1 min-w-0",
                  isActive ? "text-[var(--color-primary-dark)] bg-white" : "hover:text-white"
                )}
              >
                <item.icon 
                  className={isActive ? "text-[var(--color-accent-green)]" : ""} 
                  size={20} 
                  strokeWidth={2.5}
                />
                <span className={cn(
                  "text-[10px] sm:text-xs mt-1 font-bold truncate w-full text-center",
                  isActive ? "text-[var(--color-primary-dark)]" : "hidden sm:block"
                )}>
                  {item.name}
                </span>
                {isActive && (
                  <div className="absolute top-0 w-12 h-1 bg-[var(--color-accent-green)] rounded-b-full hidden sm:block" />
                )}
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  );
}
