import type { ReactNode } from "react";
import Image from "next/image";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-(--color-beige-bg) lg:p-5">
      <div className="mx-auto flex min-h-screen w-full max-w-[1440px] flex-col lg:grid lg:min-h-[calc(100vh-40px)] lg:grid-cols-[600px_1fr]">
        {/* Desktop Sidebar */}
        <section className="relative hidden overflow-hidden rounded-xl lg:block">
          <div className="relative h-[calc(100vh-40px)] w-full">
            <Image
              src="/assets/images/auth-image.svg"
              alt="Authentication illustration"
              fill
              priority
              className="object-cover"
            />
            <div className="relative z-10 flex h-full flex-col p-10 text-white">
              <div className="text-[32px] font-bold tracking-tighter lowercase leading-none">
                finance
              </div>

              <div className="mt-auto">
                <h1 className="mb-6 text-[32px] font-bold leading-tight">
                  Keep track of your money and save for your future
                </h1>
                <p className="text-sm leading-relaxed opacity-80 max-w-[445px]">
                  Personal finance app puts you in control of your spending. Track
                  transactions, set budgets, and add to savings pots easily.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Mobile Header */}
        <header className="flex items-center justify-center rounded-b-lg bg-(--color-primary-dark) py-6 lg:hidden">
          <div className="text-[32px] font-bold tracking-tighter lowercase leading-none text-white">
            finance
          </div>
        </header>

        {/* Auth Content */}
        <main className="flex flex-1 items-center justify-center px-4 py-11 sm:px-8">
          <div className="w-full max-w-[560px] rounded-xl bg-white px-8 py-8 sm:px-10 sm:py-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
