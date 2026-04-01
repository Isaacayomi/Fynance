"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { ChevronLeft, ChevronRight } from "@/components/icons";

import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { toggleSidebarMinimized } from "@/lib/store/features/ui/uiSlice";
import { cn } from "@/lib/utils";
import { navItems } from "@/lib/constant";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const isMinimized = useAppSelector((state) => state.ui.sidebarMinimized);

  return (
    <div className="flex h-screen overflow-hidden bg-(--color-beige-bg)">
      <aside
        className={cn(
          "hidden flex-col rounded-br-2xl bg-[var(--color-primary-dark)] text-gray-300 transition-all duration-300 md:flex",
          isMinimized ? "w-20" : "w-64",
        )}
      >
        <div className="p-8 text-2xl font-bold tracking-tighter text-white">
          {isMinimized ? "f" : "finance"}
        </div>

        <nav className="mt-6 flex-1 space-y-1 px-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex items-center rounded-xl px-4 py-4 font-semibold transition-all",
                  isActive
                    ? "bg-(--color-beige-bg) text-(--color-primary-dark)"
                    : "hover:bg-white/10 hover:text-white",
                )}
                aria-current={isActive ? "page" : undefined}
              >
                <item.Icon
                  className={cn(
                    "h-5 w-5 shrink-0 transition-colors",
                    isActive ? "text-(--color-accent-green)" : "text-[#b3b3b3]",
                  )}
                />
                {!isMinimized ? (
                  <span className="ml-4 truncate">{item.name}</span>
                ) : null}
                {isActive && !isMinimized ? (
                  <div className="absolute left-0 top-1/2 h-10 w-1 -translate-y-1/2 rounded-r-full bg-(--color-accent-green)" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="p-4">
          <button
            type="button"
            onClick={() => dispatch(toggleSidebarMinimized())}
            className="flex w-full items-center px-4 py-4 text-gray-400 transition-colors hover:text-white"
            aria-label={isMinimized ? "Expand menu" : "Minimize menu"}
          >
            {isMinimized ? (
              <ChevronRight size={20} />
            ) : (
              <ChevronLeft size={20} />
            )}
            {!isMinimized ? (
              <span className="ml-4 font-semibold">Minimize Menu</span>
            ) : null}
          </button>
        </div>
      </aside>

      <main className="flex h-full flex-1 flex-col overflow-y-auto">
        <div className="mx-auto w-full max-w-7xl p-6 pb-24 md:p-10 md:pb-10">
          {children}
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl bg-(--color-primary-dark) px-2 pt-2 md:hidden">
        <div className="flex items-stretch justify-between">
          {navItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex min-w-0 flex-1 flex-col items-center rounded-t-lg px-1 pb-3 pt-2 transition-all",
                  isActive
                    ? "border-b-4 border-[var(--color-accent-green)] bg-[var(--color-beige-bg)] text-(--color-primary-dark)"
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
