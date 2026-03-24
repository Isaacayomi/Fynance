"use client"
import React, { useState } from 'react';
import { Search, Filter, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

export default function TransactionsPage() {
  const [searchTerm, setSearchTerm] = useState('');

  const transactions = [
    { id: 1, name: 'Emma Richardson', category: 'General', date: '19 Aug 2024', amount: '+ $75.50', isPositive: true },
    { id: 2, name: 'Savory Bites Bistro', category: 'Dining Out', date: '19 Aug 2024', amount: '- $55.50', isPositive: false },
    { id: 3, name: 'Daniel Carter', category: 'General', date: '18 Aug 2024', amount: '- $42.30', isPositive: false },
    { id: 4, name: 'Sun Park', category: 'General', date: '17 Aug 2024', amount: '+ $120.00', isPositive: true },
    { id: 5, name: 'Urban Services Hub', category: 'General', date: '17 Aug 2024', amount: '- $65.00', isPositive: false },
    { id: 6, name: 'Liam Hughes', category: 'Groceries', date: '15 Aug 2024', amount: '+ $65.00', isPositive: true },
    { id: 7, name: 'Lily Ramiraz', category: 'General', date: '14 Aug 2024', amount: '+ $50.00', isPositive: true },
    { id: 8, name: 'Ethan Clark', category: 'Dining Out', date: '13 Aug 2024', amount: '- $32.50', isPositive: false },
    { id: 9, name: 'James Thompson', category: 'Entertainment', date: '11 Aug 2024', amount: '- $5.00', isPositive: false },
    { id: 10, name: 'Pixel Playground', category: 'Entertainment', date: '11 Aug 2024', amount: '- $10.00', isPositive: false },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto w-full">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Transactions</h1>
      
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
          <div className="relative w-full sm:max-w-xs">
            <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
              <Search size={18} />
            </span>
            <input 
              type="text" 
              placeholder="Search transaction" 
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[var(--color-primary-dark)] focus:ring-1 focus:ring-[var(--color-primary-dark)]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex gap-4 w-full sm:w-auto">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 hidden sm:inline">Sort by</span>
              <button className="flex items-center justify-between gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium w-full sm:w-auto">
                Latest <ChevronDown size={16} className="text-gray-500" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 hidden sm:inline">Category</span>
              <button className="flex items-center justify-between gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium w-full sm:w-auto">
                All Transactions <Filter size={16} className="text-gray-500" />
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 text-left">
                <th className="pb-4 font-normal text-sm text-gray-500 w-1/2">Recipient / Sender</th>
                <th className="pb-4 font-normal text-sm text-gray-500 w-1/4 hidden md:table-cell">Category</th>
                <th className="pb-4 font-normal text-sm text-gray-500 w-1/4 hidden sm:table-cell">Transaction Date</th>
                <th className="pb-4 font-normal text-sm text-gray-500 text-right w-1/4">Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id} className="border-b border-gray-100 last:border-b-0">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[var(--color-beige-bg)] border border-gray-200 flex items-center justify-center flex-shrink-0">
                         <span className="text-sm font-bold text-gray-600">{t.name.substring(0,2).toUpperCase()}</span>
                      </div>
                      <span className="font-bold text-sm text-gray-900">{t.name}</span>
                    </div>
                  </td>
                  <td className="py-4 hidden md:table-cell">
                    <span className="text-sm text-gray-500">{t.category}</span>
                  </td>
                  <td className="py-4 hidden sm:table-cell">
                    <span className="text-sm text-gray-500">{t.date}</span>
                  </td>
                  <td className="py-4 text-right">
                    <span className={`font-bold text-sm ${t.isPositive ? 'text-[var(--color-accent-green)]' : 'text-gray-900'}`}>
                      {t.amount}
                    </span>
                    <div className="sm:hidden text-xs text-gray-500 mt-1">{t.date}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination placeholder */}
        <div className="flex items-center justify-between mt-8 pt-4 border-t border-gray-100">
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-900 hover:bg-gray-50 transition-colors">
            <ChevronLeft size={16} /> Prev
          </button>
          <div className="flex gap-2 hidden sm:flex">
            <button className="w-10 h-10 rounded-lg bg-[var(--color-primary-dark)] text-white text-sm font-bold flex items-center justify-center">1</button>
            <button className="w-10 h-10 rounded-lg text-gray-900 text-sm font-medium hover:bg-gray-50 flex items-center justify-center border border-gray-200">2</button>
            <button className="w-10 h-10 rounded-lg text-gray-900 text-sm font-medium hover:bg-gray-50 flex items-center justify-center border border-gray-200">3</button>
            <button className="w-10 h-10 rounded-lg text-gray-900 text-sm font-medium hover:bg-gray-50 flex items-center justify-center border border-gray-200">4</button>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-900 hover:bg-gray-50 transition-colors">
            Next <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
