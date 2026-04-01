"use client"
import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

export default function OverviewPage() {
  const chartData = [
    { name: 'Entertainment', value: 50, color: 'var(--color-accent-navy)' },
    { name: 'Bills', value: 250, color: 'var(--color-accent-cyan)' },
    { name: 'Dining Out', value: 75, color: 'var(--color-accent-yellow)' },
    { name: 'Personal Care', value: 25, color: 'var(--color-accent-purple)' },
  ];

  const transactions = [
    { name: 'Emma Richardson', category: 'General', date: '19 Aug 2024', amount: '+ $75.50', isPositive: true },
    { name: 'Savory Bites Bistro', category: 'Dining Out', date: '19 Aug 2024', amount: '- $55.50', isPositive: false },
    { name: 'Daniel Carter', category: 'General', date: '18 Aug 2024', amount: '- $42.30', isPositive: false },
    { name: 'Sun Park', category: 'General', date: '17 Aug 2024', amount: '+ $120.00', isPositive: true },
    { name: 'Urban Services Hub', category: 'General', date: '17 Aug 2024', amount: '- $65.00', isPositive: false },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Overview</h1>
      
      {/* Top Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[var(--color-primary-dark)] text-white p-6 rounded-xl shadow-sm">
          <p className="text-sm opacity-80 mb-2 font-medium">Current Balance</p>
          <p className="text-3xl font-bold tracking-tight">$4,836.00</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <p className="text-sm text-gray-500 mb-2 font-medium">Income</p>
          <p className="text-3xl font-bold text-gray-900 tracking-tight">$3,814.25</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <p className="text-sm text-gray-500 mb-2 font-medium">Expenses</p>
          <p className="text-3xl font-bold text-gray-900 tracking-tight">$1,700.50</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        
        {/* Left Column */}
        <div className="space-y-6">
          
          {/* Pots */}
          <section className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Pots</h2>
              <Link href="/pots" className="text-sm text-gray-500 hover:text-gray-900 flex items-center gap-1 font-medium">
                See Details <ChevronRight size={16} />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[var(--color-beige-bg)] rounded-lg p-4 flex gap-4 items-center">
                 <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                    <span className="text-gray-900 font-bold">$</span>
                 </div>
                 <div>
                    <p className="text-sm text-gray-500 font-medium tracking-tight">Total Saved</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">$850</p>
                 </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="flex flex-col gap-1 border-l-4 border-l-[var(--color-accent-green)] pl-3">
                   <span className="text-xs text-gray-500">Savings</span>
                   <span className="font-bold text-gray-900">$159</span>
                 </div>
                 <div className="flex flex-col gap-1 border-l-4 border-l-[var(--color-accent-cyan)] pl-3">
                   <span className="text-xs text-gray-500">Gift</span>
                   <span className="font-bold text-gray-900">$40</span>
                 </div>
                 <div className="flex flex-col gap-1 border-l-4 border-l-[var(--color-accent-navy)] pl-3">
                   <span className="text-xs text-gray-500">Concert</span>
                   <span className="font-bold text-gray-900">$110</span>
                 </div>
                 <div className="flex flex-col gap-1 border-l-4 border-l-[var(--color-accent-yellow)] pl-3">
                   <span className="text-xs text-gray-500">New Laptop</span>
                   <span className="font-bold text-gray-900">$10</span>
                 </div>
              </div>
            </div>
          </section>

          {/* Transactions */}
          <section className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Transactions</h2>
              <Link href="/transactions" className="text-sm text-gray-500 hover:text-gray-900 flex items-center gap-1 font-medium">
                View All <ChevronRight size={16} />
              </Link>
            </div>
            <div className="space-y-4">
              {transactions.map((t, idx) => (
                <div key={idx} className="flex justify-between items-center py-2 border-b border-b-gray-100 last:border-b-0">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[var(--color-beige-bg)]"></div>
                    <div>
                      <p className="font-bold text-sm text-gray-900">{t.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold text-sm ${t.isPositive ? 'text-[var(--color-accent-green)]' : 'text-gray-900'}`}>
                      {t.amount}
                    </p>
                    <p className="text-xs text-gray-500">{t.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>

        {/* Right Column */}
        <div className="space-y-6">
          
          {/* Budgets */}
          <section className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Budgets</h2>
              <Link href="/budgets" className="text-sm text-gray-500 hover:text-gray-900 flex items-center gap-1 font-medium">
                See Details <ChevronRight size={16} />
              </Link>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="w-1/2 h-64 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      innerRadius={80}
                      outerRadius={110}
                      paddingAngle={0}
                      dataKey="value"
                      stroke="transparent"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                {/* Center text for Donut Chart */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                  <p className="text-3xl font-bold text-gray-900">$338</p>
                  <p className="text-xs text-gray-500">of $975 limit</p>
                </div>
              </div>
              
              <div className="flex flex-col gap-4">
                {chartData.map((d, i) => (
                  <div key={i} className="flex flex-col gap-1 border-l-4 pl-3" style={{ borderLeftColor: d.color }}>
                    <span className="text-xs text-gray-500">{d.name}</span>
                    <span className="font-bold text-gray-900">${d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Recurring Bills */}
          <section className="bg-white rounded-xl p-6 shadow-sm">
             <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">Recurring Bills</h2>
              <Link href="/recurring-bills" className="text-sm text-gray-500 hover:text-gray-900 flex items-center gap-1 font-medium">
                See Details <ChevronRight size={16} />
              </Link>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between p-4 bg-[var(--color-beige-bg)] border-l-4 border-l-[var(--color-accent-green)] rounded-lg">
                 <span className="text-sm text-gray-600 font-medium">Paid Bills</span>
                 <span className="text-sm font-bold text-gray-900">$190.00</span>
              </div>
              <div className="flex justify-between p-4 bg-[var(--color-beige-bg)] border-l-4 border-l-[var(--color-accent-yellow)] rounded-lg">
                 <span className="text-sm text-gray-600 font-medium">Total Upcoming</span>
                 <span className="text-sm font-bold text-gray-900">$194.98</span>
              </div>
              <div className="flex justify-between p-4 bg-[var(--color-beige-bg)] border-l-4 border-l-[var(--color-accent-cyan)] rounded-lg">
                 <span className="text-sm text-gray-600 font-medium">Due Soon</span>
                 <span className="text-sm font-bold text-gray-900">$59.98</span>
              </div>
            </div>
          </section>
        </div>
        
      </div>
    </div>
  );
}
