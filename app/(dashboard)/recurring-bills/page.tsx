"use client";
import React, { useState } from "react";
import { Search, ChevronDown, Check } from "lucide-react";

export default function RecurringBillsPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const bills = [
    {
      id: 1,
      name: "Spark Electric Solutions",
      date: "Monthly - 2nd",
      amount: 59.98,
      status: "paid",
    },
    {
      id: 2,
      name: "Alpha Analytics",
      date: "Monthly - 5th",
      amount: 39.99,
      status: "paid",
    },
    {
      id: 3,
      name: "Nimbus Data Storage",
      date: "Monthly - 7th",
      amount: 9.99,
      status: "due-soon",
    },
    {
      id: 4,
      name: "Elevate Education",
      date: "Monthly - 14th",
      amount: 49.99,
      status: "upcoming",
    },
    {
      id: 5,
      name: "Nova Streaming",
      date: "Monthly - 16th",
      amount: 14.99,
      status: "upcoming",
    },
    {
      id: 6,
      name: "Aqua Tech",
      date: "Monthly - 21st",
      amount: 24.99,
      status: "upcoming",
    },
    {
      id: 7,
      name: "Health Plus",
      date: "Yearly - 23rd",
      amount: 15.0,
      status: "upcoming",
    },
    {
      id: 8,
      name: "Smart Home Solutions",
      date: "Monthly - 28th",
      amount: 30.02,
      status: "upcoming",
    },
  ];

  const totalPaid = bills
    .filter((b) => b.status === "paid")
    .reduce((acc, b) => acc + b.amount, 0);
  const totalUpcoming = bills
    .filter((b) => b.status === "upcoming")
    .reduce((acc, b) => acc + b.amount, 0);
  const totalDueSoon = bills
    .filter((b) => b.status === "due-soon")
    .reduce((acc, b) => acc + b.amount, 0);

  return (
    <div className="space-y-6 max-w-5xl mx-auto w-full pb-20 md:pb-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Recurring Bills</h1>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left Column Summary */}
        <div className="w-full lg:w-1/3 space-y-6">
          <div className="bg-[var(--color-primary-dark)] text-white p-6 rounded-xl shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
            </div>
            <div>
              <p className="text-sm opacity-80 mb-1 font-medium">Total Bills</p>
              <p className="text-3xl font-bold tracking-tight">
                ${(totalPaid + totalUpcoming + totalDueSoon).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Summary</h2>
            <div className="space-y-4">
              <div className="flex justify-between py-1 border-b border-gray-100 last:border-0">
                <span className="text-sm text-gray-500 font-medium">
                  Paid Bills
                </span>
                <span className="text-sm font-bold text-gray-900">
                  ${totalPaid.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-100 last:border-0">
                <span className="text-sm text-gray-500 font-medium">
                  Total Upcoming
                </span>
                <span className="text-sm font-bold text-gray-900">
                  ${totalUpcoming.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-100 last:border-0">
                <span className="text-sm text-[var(--color-accent-red)] font-medium">
                  Due Soon
                </span>
                <span className="text-sm font-bold text-[var(--color-accent-red)]">
                  ${totalDueSoon.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column Bills List */}
        <div className="w-full lg:w-2/3 bg-white rounded-xl shadow-sm p-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
            <div className="relative w-full sm:max-w-xs">
              <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
                <Search size={18} />
              </span>
              <input
                type="text"
                placeholder="Search bills"
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[var(--color-primary-dark)] focus:ring-1 focus:ring-[var(--color-primary-dark)]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-sm text-gray-500 hidden sm:inline">
                Sort by
              </span>
              <button className="flex items-center justify-between gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium w-full sm:w-auto">
                Latest <ChevronDown size={16} className="text-gray-500" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 text-left">
                  <th className="pb-4 font-normal text-sm text-gray-500 w-1/2">
                    Bill Title
                  </th>
                  <th className="pb-4 font-normal text-sm text-gray-500 w-1/4">
                    Due Date
                  </th>
                  <th className="pb-4 font-normal text-sm text-gray-500 text-right w-1/4">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {bills.map((b) => (
                  <tr
                    key={b.id}
                    className="border-b border-gray-100 last:border-b-0"
                  >
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[var(--color-beige-bg)] flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-bold text-gray-600">
                            {b.name.charAt(0)}
                          </span>
                        </div>
                        <span className="font-bold text-sm text-gray-900">
                          {b.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`${b.status === "paid" ? "text-[var(--color-accent-green)]" : b.status === "due-soon" ? "text-[var(--color-accent-red)]" : "text-gray-900"} text-sm`}
                        >
                          {b.status === "paid" && (
                            <Check size={16} className="inline mr-1" />
                          )}
                          {b.date}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 text-right">
                      <span
                        className={`font-bold text-sm ${b.status === "due-soon" ? "text-[var(--color-accent-red)]" : "text-gray-900"}`}
                      >
                        ${b.amount.toFixed(2)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
