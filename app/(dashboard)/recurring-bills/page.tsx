"use client";

import { useMemo } from "react";

import { Check, ChevronDown, Search } from "@/components/icons";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { useLoading } from "@/lib/hooks/use-loading";
import { setRecurringBillsSearchTerm } from "@/lib/store/features/ui/uiSlice";
import { bills } from "@/lib/constant";

export default function RecurringBillsPage() {
  const isLoading = useLoading();
  const dispatch = useAppDispatch();
  const searchTerm = useAppSelector(
    (state) => state.ui.recurringBillsSearchTerm,
  );

  const filteredBills = useMemo(
    () =>
      bills.filter((bill) =>
        [bill.name, bill.date, bill.status]
          .join(" ")
          .toLowerCase()
          .includes(searchTerm.trim().toLowerCase()),
      ),
    [searchTerm],
  );

  const totalPaid = filteredBills
    .filter((bill) => bill.status === "paid")
    .reduce((acc, bill) => acc + bill.amount, 0);
  const totalUpcoming = filteredBills
    .filter((bill) => bill.status === "upcoming")
    .reduce((acc, bill) => acc + bill.amount, 0);
  const totalDueSoon = filteredBills
    .filter((bill) => bill.status === "due-soon")
    .reduce((acc, bill) => acc + bill.amount, 0);

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-6 pb-20 md:pb-6">
        <Skeleton className="mb-8 h-10 w-64" />

        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="w-full space-y-6 lg:w-1/3">
            <Skeleton className="h-29 rounded-xl" />
            <div className="rounded-xl bg-white p-6 shadow-sm">
              <Skeleton className="mb-4 h-7 w-24" />
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex justify-between py-1">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="w-full rounded-xl bg-white p-6 shadow-sm lg:w-2/3">
            <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
              <Skeleton className="h-10 w-full sm:max-w-xs" />
              <Skeleton className="h-10 w-32" />
            </div>

            <div className="space-y-4">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-4 border-b border-gray-100 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-20 md:pb-6">
      <h1 className="mb-8 text-3xl font-bold text-gray-900">Recurring Bills</h1>

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="w-full space-y-6 lg:w-1/3">
          <div className="flex items-center gap-4 rounded-xl bg-(--color-primary-dark) p-6 text-white shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white/10">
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
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
            <div>
              <p className="mb-1 text-sm font-medium opacity-80">Total Bills</p>
              <p className="text-3xl font-bold tracking-tight">
                ${(totalPaid + totalUpcoming + totalDueSoon).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-gray-900">Summary</h2>
            <div className="space-y-4">
              <div className="flex justify-between border-b border-gray-100 py-1 last:border-0">
                <span className="text-sm font-medium text-gray-500">
                  Paid Bills
                </span>
                <span className="text-sm font-bold text-gray-900">
                  ${totalPaid.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between border-b border-gray-100 py-1 last:border-0">
                <span className="text-sm font-medium text-gray-500">
                  Total Upcoming
                </span>
                <span className="text-sm font-bold text-gray-900">
                  ${totalUpcoming.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between border-b border-gray-100 py-1 last:border-0">
                <span className="text-sm font-medium text-(--color-accent-red)">
                  Due Soon
                </span>
                <span className="text-sm font-bold text-(--color-accent-red)">
                  ${totalDueSoon.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full rounded-xl bg-white p-6 shadow-sm lg:w-2/3">
          <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="relative w-full sm:max-w-xs">
              <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
                <Search size={18} />
              </span>
              <input
                type="text"
                placeholder="Search bills"
                className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-4 text-sm focus:border-(--color-primary-dark) focus:outline-none focus:ring-1 focus:ring-(--color-primary-dark)"
                value={searchTerm}
                onChange={(event) =>
                  dispatch(setRecurringBillsSearchTerm(event.target.value))
                }
              />
            </div>

            <div className="flex w-full items-center gap-2 sm:w-auto">
              <span className="hidden text-sm text-gray-500 sm:inline">
                Sort by
              </span>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium sm:w-auto"
              >
                Latest <ChevronDown size={16} className="text-gray-500" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 text-left">
                  <th className="w-1/2 pb-4 text-sm font-normal text-gray-500">
                    Bill Title
                  </th>
                  <th className="w-1/4 pb-4 text-sm font-normal text-gray-500">
                    Due Date
                  </th>
                  <th className="w-1/4 pb-4 text-right text-sm font-normal text-gray-500">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredBills.map((bill) => (
                  <tr
                    key={bill.id}
                    className="border-b border-gray-100 last:border-b-0"
                  >
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <PersonAvatar
                          name={bill.name}
                          size={40}
                          className="h-10 w-10 shrink-0"
                        />
                        <span className="text-sm font-bold text-gray-900">
                          {bill.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-sm ${bill.status === "paid" ? "text-(--color-accent-green)" : bill.status === "due-soon" ? "text-(--color-accent-red)" : "text-gray-900"}`}
                        >
                          {bill.status === "paid" ? (
                            <Check size={16} className="mr-1 inline" />
                          ) : null}
                          {bill.date}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 text-right">
                      <span
                        className={`text-sm font-bold ${bill.status === "due-soon" ? "text-(--color-accent-red)" : "text-gray-900"}`}
                      >
                        ${bill.amount.toFixed(2)}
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
