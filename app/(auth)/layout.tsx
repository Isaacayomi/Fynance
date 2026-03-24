import React from 'react';


export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-[var(--color-beige-bg)]">
      {/* Left side: Illustration Panel (hidden on small screens) */}
      <div className="hidden lg:flex lg:w-1/2 p-6 flex-col">
        <div className="bg-[var(--color-primary-dark)] text-white flex-1 rounded-2xl flex flex-col p-10 relative overflow-hidden">
          <div className="text-3xl font-bold z-10">finance</div>
          
          <div className="flex-1 flex items-center justify-center z-10">
            {/* Placeholder for illustration since we don't have the exact asset */}
            <div className="w-full max-w-md h-80 bg-white/10 rounded-2xl border border-white/20 flex items-center justify-center backdrop-blur-sm">
               <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="opacity-50">
                <rect width="20" height="14" x="2" y="5" rx="2" />
                <line x1="2" x2="22" y1="10" y2="10" />
               </svg>
            </div>
          </div>
          
          <div className="z-10 mt-auto pt-8">
            <h1 className="text-4xl font-bold mb-4 max-w-sm">Keep track of your money and save for your future</h1>
            <p className="text-sm text-gray-300 max-w-sm">Personal finance app puts you in control of your spending. Track transactions, set budgets, and add to savings pots easily.</p>
          </div>
          
          {/* Decorative background vectors could go here */}
        </div>
      </div>
      
      {/* Right side: Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 lg:p-24">
        {children}
      </div>
    </div>
  );
}
