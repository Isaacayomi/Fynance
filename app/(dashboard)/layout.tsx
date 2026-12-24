"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import toast from "react-hot-toast";

import { ChevronLeft, ChevronRight, LogOut } from "@/components/icons";
import { Button } from "@/components/ui/button";

import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { logout } from "@/lib/store/features/auth/authSlice";
import { toggleSidebarMinimized } from "@/lib/store/features/ui/uiSlice";
import { cn } from "@/lib/utils";
import { navItems } from "@/lib/constant";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const isMinimized = useAppSelector((state) => state.ui.sidebarMinimized);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const isAuthReady = useAppSelector((state) => state.auth.isReady);
  const user = useAppSelector((state) => state.auth.user);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (isAuthReady && !isAuthenticated) {
      // Protect dashboard routes by forcing unauthenticated users back to login.
      router.replace("/login");
    }
  }, [isAuthReady, isAuthenticated, router]);

  const handleLogout = () => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    import("@/lib/auth")
      .then(({ logoutUser }) => logoutUser())
      .then(() => {
        dispatch(logout());
        toast.success("Signed out.");
        router.replace("/login");
      })
      .catch((error) => {
        const message =
          error instanceof Error ? error.message : "Unable to sign out.";
        toast.error(message);
      })
      .finally(() => {
        setIsLoggingOut(false);
      });
  };

  if (!isAuthReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-(--color-beige-bg)">
        <div className="relative flex h-14 w-14 items-center justify-center">
          {/* Outer ring — slow */}
          <span className="absolute inset-0 animate-spin rounded-full border-4 border-(--color-primary-dark)/10 border-t-(--color-primary-dark)" style={{ animationDuration: "1.2s" }} />
          {/* Inner ring — fast, counter-clockwise */}
          <span className="absolute inset-3 animate-spin rounded-full border-4 border-(--color-accent-green)/20 border-t-(--color-accent-green)" style={{ animationDuration: "0.7s", animationDirection: "reverse" }} />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-(--color-beige-bg)">
      <aside
        className={cn(
          "hidden flex-col bg-(--color-sidebar) text-(--color-sidebar-text) transition-all duration-300 md:flex",
          isMinimized ? "w-20" : "w-64",
        )}
      >
        <div className="p-8 text-2xl font-bold tracking-tighter text-white">
          {isMinimized ? "f" : "fynance"}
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
                    : "hover:bg-white/10 hover:text-(--color-sidebar-text-hover)",
                )}
                aria-current={isActive ? "page" : undefined}
              >
                <item.Icon
                  className={cn(
                    "h-5 w-5 shrink-0 transition-colors",
                    isActive ? "text-(--color-accent-green)" : "text-(--color-sidebar-text)",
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
          {!isMinimized ? (
            <div className="mb-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white">
              <p className="text-xs uppercase tracking-[0.16em] text-(--color-sidebar-text)">
                Signed in as
              </p>
              <p
                className="mt-1 max-w-full truncate font-semibold"
                title={user?.email ?? "demo@fynance.app"}
              >
                {user?.name ?? "Demo User"}
              </p>
            </div>
          ) : null}

          {!isMinimized ? (
            <Button
              type="button"
              variant="outline"
              onClick={handleLogout}
              className="mb-3 w-full border-white/10 bg-white/5 text-white hover:bg-white/10 hover:text-(--color-sidebar-text-hover)"
              disabled={isLoggingOut}
            >
              {isLoggingOut ? (
                <span className="inline-flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Signing out
                </span>
              ) : (
                "Sign Out"
              )}
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              onClick={handleLogout}
              className="mb-3 w-full justify-center rounded-xl px-4 py-4 text-(--color-sidebar-text) hover:bg-white/10 hover:text-(--color-sidebar-text-hover)"
              disabled={isLoggingOut}
              loading={isLoggingOut}
              loadingLabel="Out"
            >
              Out
            </Button>
          )}

          <button
            type="button"
            onClick={() => dispatch(toggleSidebarMinimized())}
            className="flex w-full items-center px-4 py-4 text-(--color-sidebar-text) transition-colors hover:text-(--color-sidebar-text-hover)"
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
        <div className="flex items-center justify-between border-b border-(--color-border) bg-(--color-surface) px-4 py-3 md:hidden">
          <span className="text-xl font-bold tracking-tighter text-(--color-primary-dark)">
            fynance
          </span>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="flex items-center justify-end gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-(--color-accent-green) text-xs font-bold text-white">
                  {user?.name
                    ?.split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2) ?? "U"}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  disabled={isLoggingOut}
                  className="flex h-11 w-11 items-center justify-center"
                >
                  <LogOut size={20} />
                </button>
              </div>
              <p className="mt-0.5 text-xs text-(--color-sidebar-text)">{user?.email}</p>
            </div>
          </div>
        </div>
        <div className="mx-auto w-full max-w-7xl p-6 pb-24 md:p-10 md:pb-10">
          {children}
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl bg-(--color-sidebar) px-2 pt-2 md:hidden">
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
                    ? "border-b-4 border-(--color-accent-green) bg-(--color-beige-bg) text-(--color-primary-dark)"
                    : "text-(--color-sidebar-text) hover:text-(--color-sidebar-text-hover)",
                )}
                aria-current={isActive ? "page" : undefined}
              >
                <item.Icon
                  className={cn(
                    "h-5 w-5 transition-colors",
                    isActive ? "text-(--color-accent-green)" : "text-(--color-sidebar-text)",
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
