"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BudgetsNavIcon,
  HomeNavIcon,
  PotsNavIcon,
  RecurringBillsNavIcon,
  TransactionsNavIcon,
} from "@/components/navigation/nav-icons";

const navItems = [
  { name: "Overview", href: "/", Icon: HomeNavIcon },
  { name: "Transactions", href: "/transactions", Icon: TransactionsNavIcon },
  { name: "Budgets", href: "/budgets", Icon: BudgetsNavIcon },
  { name: "Pots", href: "/pots", Icon: PotsNavIcon },
  {
    name: "Recurring Bills",
    href: "/recurring-bills",
    Icon: RecurringBillsNavIcon,
  },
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
          isMinimized ? "w-20" : "w-64",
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
                  "relative flex items-center px-4 py-4 rounded-xl transition-all font-semibold",
                  isActive
                    ? "bg-[var(--color-beige-bg)] text-[var(--color-primary-dark)]"
                    : "hover:text-white hover:bg-white/10",
                )}
                aria-current={isActive ? "page" : undefined}
              >
                <item.Icon
                  className={cn(
                    "flex-shrink-0 transition-colors h-5 w-5",
                    isActive
                      ? "text-[var(--color-accent-green)]"
                      : "text-[#b3b3b3]",
                  )}
                />
                {!isMinimized && (
                  <span className="ml-4 truncate">{item.name}</span>
                )}
                {/* Active indicator bar */}
                {isActive && !isMinimized && (
                  <div className="absolute left-0 top-1/2 h-10 w-1 -translate-y-1/2 rounded-r-full bg-[var(--color-accent-green)]" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="flex items-center px-4 py-4 w-full text-gray-400 hover:text-white transition-colors"
          >
            {isMinimized ? (
              <ChevronRight size={20} />
            ) : (
              <ChevronLeft size={20} />
            )}
            {!isMinimized && (
              <span className="ml-4 font-semibold">Minimize Menu</span>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-y-auto">
        <div className="mx-auto w-full max-w-7xl p-6 pb-24 md:p-10 md:pb-10">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation (Visible only on small screens) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl bg-[var(--color-primary-dark)] px-2 pt-2">
        <div className="flex items-stretch justify-between">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex flex-1 min-w-0 flex-col items-center rounded-t-lg px-1 pb-3 pt-2 transition-all",
                  isActive
                    ? "bg-[var(--color-beige-bg)] text-[var(--color-primary-dark)] border-b-4 border-[var(--color-accent-green)]"
                    : "text-[#b3b3b3] hover:text-white",
                )}
                aria-current={isActive ? "page" : undefined}
              >
                <item.Icon
                  className={cn(
                    "h-5 w-5 transition-colors",
                    isActive
                      ? "text-[var(--color-accent-green)]"
                      : "text-[#b3b3b3]",
                  )}
                />
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
