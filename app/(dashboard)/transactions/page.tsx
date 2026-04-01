"use client";

import { useMemo } from "react";

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  Search,
} from "@/components/icons";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { useLoading } from "@/lib/hooks/use-loading";
import { setTransactionsSearchTerm } from "@/lib/store/features/ui/uiSlice";
import { transactions } from "@/lib/constant";

export default function TransactionsPage() {
  const isLoading = useLoading();
  const dispatch = useAppDispatch();
  const searchTerm = useAppSelector((state) => state.ui.transactionsSearchTerm);

  const filteredTransactions = useMemo(
    () =>
      transactions.filter((transaction) =>
        [transaction.name, transaction.category, transaction.date]
          .join(" ")
          .toLowerCase()
          .includes(searchTerm.trim().toLowerCase()),
      ),
    [searchTerm],
  );

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <Skeleton className="mb-8 h-10 w-48" />

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
            <Skeleton className="h-10 w-full sm:max-w-xs" />
            <div className="flex w-full gap-4 sm:w-auto">
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-10 w-40" />
            </div>
          </div>

          <div className="space-y-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex items-center justify-between py-4 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <Skeleton className="hidden h-4 w-24 md:block" />
                <Skeleton className="hidden h-4 w-24 sm:block" />
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-between pt-4">
            <Skeleton className="h-10 w-24" />
            <div className="hidden gap-2 sm:flex">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-10 w-10" />
              ))}
            </div>
            <Skeleton className="h-10 w-24" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <h1 className="mb-8 text-3xl font-bold text-gray-900">Transactions</h1>

      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="relative w-full sm:max-w-xs">
            <span className="absolute inset-y-0 left-3 flex items-center text-gray-400">
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Search transaction"
              className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-4 text-sm focus:border-(--color-primary-dark) focus:outline-none focus:ring-1 focus:ring-(--color-primary-dark)"
              value={searchTerm}
              onChange={(event) =>
                dispatch(setTransactionsSearchTerm(event.target.value))
              }
            />
          </div>

          <div className="flex w-full gap-4 sm:w-auto">
            <div className="flex items-center gap-2">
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
            <div className="flex items-center gap-2">
              <span className="hidden text-sm text-gray-500 sm:inline">
                Category
              </span>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium sm:w-auto"
              >
                All Transactions <Filter size={16} className="text-gray-500" />
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 text-left">
                <th className="w-1/2 pb-4 text-sm font-normal text-gray-500">
                  Recipient / Sender
                </th>
                <th className="hidden w-1/4 pb-4 text-sm font-normal text-gray-500 md:table-cell">
                  Category
                </th>
                <th className="hidden w-1/4 pb-4 text-sm font-normal text-gray-500 sm:table-cell">
                  Transaction Date
                </th>
                <th className="w-1/4 pb-4 text-right text-sm font-normal text-gray-500">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((transaction, index) => (
                <tr
                  key={index}
                  className="border-b border-gray-100 last:border-b-0"
                >
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <PersonAvatar
                        name={transaction.name}
                        size={40}
                        className="h-10 w-10 shrink-0"
                      />
                      <span className="text-sm font-bold text-gray-900">
                        {transaction.name}
                      </span>
                    </div>
                  </td>
                  <td className="hidden py-4 md:table-cell">
                    <span className="text-sm text-gray-500">
                      {transaction.category}
                    </span>
                  </td>
                  <td className="hidden py-4 sm:table-cell">
                    <span className="text-sm text-gray-500">
                      {transaction.date}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <span
                      className={`text-sm font-bold ${transaction.isPositive ? "text-(--color-accent-green)" : "text-gray-900"}`}
                    >
                      {transaction.amount}
                    </span>
                    <div className="mt-1 text-xs text-gray-500 sm:hidden">
                      {transaction.date}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-gray-100 pt-4">
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-50"
          >
            <ChevronLeft size={16} /> Prev
          </button>
          <div className="hidden gap-2 sm:flex">
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-(--color-primary-dark) text-sm font-bold text-white"
            >
              1
            </button>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-sm font-medium text-gray-900 hover:bg-gray-50"
            >
              2
            </button>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-sm font-medium text-gray-900 hover:bg-gray-50"
            >
              3
            </button>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-sm font-medium text-gray-900 hover:bg-gray-50"
            >
              4
            </button>
          </div>
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-50"
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
