"use client"
import React from 'react';
import { MoreHorizontal } from 'lucide-react';

export default function PotsPage() {
  const pots = [
    { title: 'Savings', saved: 159, target: 2000, color: 'var(--color-accent-green)' },
    { title: 'Concert Ticket', saved: 110, target: 150, color: 'var(--color-accent-navy)' },
    { title: 'Gift', saved: 40, target: 60, color: 'var(--color-accent-cyan)' },
    { title: 'New Laptop', saved: 10, target: 1000, color: 'var(--color-accent-yellow)' },
    { title: 'Holiday', saved: 531, target: 1440, color: 'var(--color-accent-purple)' },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto w-full pb-20 md:pb-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Pots</h1>
        <button className="bg-[var(--color-primary-dark)] text-white px-4 py-3 rounded-lg text-sm font-bold hover:bg-gray-800 transition-colors">
          + Add New Pot
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {pots.map((pot, index) => {
           const percentage = Math.min((pot.saved / pot.target) * 100, 100);
           
           return (
             <div key={index} className="bg-white rounded-xl shadow-sm p-6">
               <div className="flex justify-between items-center mb-6">
                 <div className="flex items-center gap-4">
                   <div className="w-4 h-4 rounded-full" style={{ backgroundColor: pot.color }}></div>
                   <h2 className="text-xl font-bold text-gray-900">{pot.title}</h2>
                 </div>
                 <button className="text-gray-400 hover:text-gray-600 transition-colors">
                   <MoreHorizontal size={20} />
                 </button>
               </div>
               
               <div className="flex justify-between items-end mb-4">
                 <p className="text-sm text-gray-500 font-medium mb-1">Total Saved</p>
                 <p className="text-3xl font-bold text-gray-900 tracking-tight">${pot.saved.toFixed(2)}</p>
               </div>

               <div className="w-full h-2 bg-[var(--color-beige-bg)] rounded-full overflow-hidden mb-3">
                 <div 
                   className="h-full rounded-full transition-all duration-500 ease-in-out" 
                   style={{ width: `${percentage}%`, backgroundColor: pot.color }}
                 ></div>
               </div>

               <div className="flex justify-between items-center mb-6">
                 <span className="text-xs text-gray-500 font-medium">{percentage.toFixed(1)}%</span>
                 <span className="text-xs text-gray-500 font-medium">Target of ${pot.target}</span>
               </div>

               <div className="flex gap-4">
                 <button className="flex-1 bg-[var(--color-beige-bg)] hover:bg-gray-200 text-gray-900 py-3 rounded-lg text-sm font-bold transition-colors">
                   + Add Money
                 </button>
                 <button className="flex-1 bg-[var(--color-beige-bg)] hover:bg-gray-200 text-gray-900 py-3 rounded-lg text-sm font-bold transition-colors">
                   Withdraw
                 </button>
               </div>
             </div>
           )
        })}
      </div>
    </div>
  );
}
