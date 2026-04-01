"use client"
import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { MoreHorizontal } from 'lucide-react';

export default function BudgetsPage() {
  const chartData = [
    { name: 'Entertainment', value: 50, maximum: 50, color: 'var(--color-accent-navy)' },
    { name: 'Bills', value: 250, maximum: 750, color: 'var(--color-accent-cyan)' },
    { name: 'Dining Out', value: 75, maximum: 75, color: 'var(--color-accent-yellow)' },
    { name: 'Personal Care', value: 25, maximum: 100, color: 'var(--color-accent-purple)' },
  ];

  const totalSpent = chartData.reduce((acc, curr) => acc + curr.value, 0);
  const totalLimit = chartData.reduce((acc, curr) => acc + curr.maximum, 0);

  return (
    <div className="space-y-6 max-w-5xl mx-auto w-full pb-20 md:pb-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Budgets</h1>
        <button className="bg-[var(--color-primary-dark)] text-white px-4 py-3 rounded-lg text-sm font-bold hover:bg-gray-800 transition-colors">
          + Add New Budget
        </button>
      </div>
      
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Left visually representing all budgets chart */}
        <div className="w-full lg:w-[40%] bg-white rounded-xl shadow-sm p-6 lg:self-start lg:sticky lg:top-6">
          <div className="h-64 relative mb-6">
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
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
              <p className="text-3xl font-bold text-gray-900">${totalSpent}</p>
              <p className="text-sm text-gray-500 mt-1">of ${totalLimit} limit</p>
            </div>
          </div>
          
          <h2 className="text-lg font-bold text-gray-900 mb-4">Spending Summary</h2>
          <div className="space-y-4">
            {chartData.map((d, i) => (
              <div key={i} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div className="w-1 h-5 rounded-full" style={{ backgroundColor: d.color }}></div>
                  <span className="text-sm text-gray-500 font-medium">{d.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-900">${d.value}</span>
                  <span className="text-xs text-gray-400">of ${d.maximum}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right side listing out details of each budget */}
        <div className="w-full lg:w-[60%] space-y-6">
          {chartData.map((budget, i) => {
             const progressPercentage = Math.min((budget.value / budget.maximum) * 100, 100);
             return (
              <div key={i} className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: budget.color }}></div>
                    <h2 className="text-xl font-bold text-gray-900">{budget.name}</h2>
                  </div>
                  <button className="text-gray-400 hover:text-gray-600 transition-colors">
                    <MoreHorizontal size={20} />
                  </button>
                </div>
                
                <p className="text-sm text-gray-500 font-medium mb-1">Maximum of ${budget.maximum}</p>
                <div className="w-full h-8 bg-[var(--color-beige-bg)] rounded-lg overflow-hidden flex items-center p-1 mb-4">
                  <div 
                    className="h-full rounded-md transition-all duration-500 ease-in-out" 
                    style={{ width: `${progressPercentage}%`, backgroundColor: budget.color }}
                  ></div>
                </div>
                
                <div className="flex justify-between grid grid-cols-2">
                  <div className="border-l-4 pl-3" style={{ borderLeftColor: budget.color }}>
                     <p className="text-xs text-gray-500 font-medium mb-1">Spent</p>
                     <p className="text-sm font-bold text-gray-900">${budget.value}</p>
                  </div>
                  <div className="border-l-4 pl-3 border-[var(--color-beige-bg)]">
                     <p className="text-xs text-gray-500 font-medium mb-1">Remaining</p>
                     <p className="text-sm font-bold text-gray-900">${budget.maximum - budget.value}</p>
                  </div>
                </div>

                <div className="mt-6 bg-[var(--color-beige-bg)] rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                     <h3 className="text-sm font-bold text-gray-900">Latest Spending</h3>
                     <span className="text-xs text-gray-500 font-medium">See All</span>
                  </div>
                  <div className="space-y-3">
                     <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3 mt-1">
                          <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center">
                             <span className="text-xs font-bold text-gray-600">S</span>
                          </div>
                          <span className="text-xs font-bold text-gray-900">Store / Service</span>
                        </div>
                        <div className="text-right mt-1">
                           <p className="text-xs font-bold text-gray-900">-$15.00</p>
                           <p className="text-[10px] text-gray-500">12 Aug 2024</p>
                        </div>
                     </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

      </div>
    </div>
  );
}
