"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  Search,
} from "@/components/icons";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { setTransactionsSearchTerm } from "@/lib/store/features/ui/uiSlice";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { cn, formatCurrency } from "@/lib/utils";

const PAGE_SIZE = 4;
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

type SortOption = "latest" | "oldest" | "amount-desc" | "amount-asc";
type FilterOption = "all" | "income" | "expense" | string;

const SORT_OPTIONS: Array<{ label: string; value: SortOption }> = [
  { label: "Latest", value: "latest" },
  { label: "Oldest", value: "oldest" },
  { label: "Highest Amount", value: "amount-desc" },
  { label: "Lowest Amount", value: "amount-asc" },
];

function parseTransactionDate(value: string) {
  const [day, month, year] = value.split(" ");
  const monthIndex = MONTHS.indexOf(month as (typeof MONTHS)[number]);

  if (monthIndex < 0) {
    return 0;
  }

  return new Date(Number(year), monthIndex, Number(day)).getTime();
}

function getDisplayAmount(isPositive: boolean, amount: number) {
  return isPositive ? amount : -amount;
}

export default function TransactionsPage() {
  const dispatch = useAppDispatch();
  const searchTerm = useAppSelector((state) => state.ui.transactionsSearchTerm);
  const transactions = useAppSelector((state) => state.finance.transactions);

  const [sortBy, setSortBy] = useState<SortOption>("latest");
  const [filterBy, setFilterBy] = useState<FilterOption>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeMenu, setActiveMenu] = useState<"sort" | "filter" | null>(null);

  const sortMenuRef = useRef<HTMLDivElement>(null);
  const filterMenuRef = useRef<HTMLDivElement>(null);

  const availableCategories = useMemo(
    () => Array.from(new Set(transactions.map((transaction) => transaction.category))).sort(),
    [transactions],
  );

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;

      if (sortMenuRef.current && !sortMenuRef.current.contains(target)) {
        setActiveMenu((current) => (current === "sort" ? null : current));
      }

      if (filterMenuRef.current && !filterMenuRef.current.contains(target)) {
        setActiveMenu((current) => (current === "filter" ? null : current));
      }
    };

    document.addEventListener("mousedown", handlePointerDown);

    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  const visibleTransactions = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    const searchedTransactions = transactions.filter((transaction) =>
      [transaction.name, transaction.category, transaction.date]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch),
    );

    const filteredTransactions = searchedTransactions.filter((transaction) => {
      if (filterBy === "all") {
        return true;
      }

      if (filterBy === "income") {
        return transaction.isPositive;
      }

      if (filterBy === "expense") {
        return !transaction.isPositive;
      }

      return transaction.category === filterBy;
    });

    const sortedTransactions = [...filteredTransactions].sort((left, right) => {
      switch (sortBy) {
        case "oldest":
          return parseTransactionDate(left.date) - parseTransactionDate(right.date);
        case "amount-desc":
          return (
            getDisplayAmount(right.isPositive, right.amount) -
            getDisplayAmount(left.isPositive, left.amount)
          );
        case "amount-asc":
          return (
            getDisplayAmount(left.isPositive, left.amount) -
            getDisplayAmount(right.isPositive, right.amount)
          );
        case "latest":
        default:
          return parseTransactionDate(right.date) - parseTransactionDate(left.date);
      }
    });

    return sortedTransactions;
  }, [filterBy, searchTerm, sortBy, transactions]);

  const totalPages = Math.max(1, Math.ceil(visibleTransactions.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStart = (safePage - 1) * PAGE_SIZE;
  const pagedTransactions = visibleTransactions.slice(
    pageStart,
    pageStart + PAGE_SIZE,
  );

  const sortLabel =
    SORT_OPTIONS.find((option) => option.value === sortBy)?.label ?? "Latest";

  const filterLabel =
    filterBy === "all"
      ? "All Transactions"
      : filterBy === "income"
        ? "Income"
        : filterBy === "expense"
          ? "Expenses"
          : filterBy;

  const startRow = visibleTransactions.length === 0 ? 0 : pageStart + 1;
  const endRow = Math.min(pageStart + PAGE_SIZE, visibleTransactions.length);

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
                {
                  dispatch(setTransactionsSearchTerm(event.target.value));
                  setCurrentPage(1);
                }
              }
            />
          </div>

          <div className="flex w-full gap-4 sm:w-auto">
            <div className="relative flex-1 sm:flex-initial" ref={sortMenuRef}>
              <span className="hidden text-sm text-gray-500 sm:inline">
                Sort by
              </span>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium sm:w-auto"
                onClick={() =>
                  setActiveMenu((current) => (current === "sort" ? null : "sort"))
                }
                aria-haspopup="menu"
                aria-expanded={activeMenu === "sort"}
              >
                {sortLabel} <ChevronDown size={16} className="text-gray-500" />
              </button>

              {activeMenu === "sort" ? (
                <div className="absolute right-0 top-full z-20 mt-2 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
                  {SORT_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={cn(
                        "block w-full px-4 py-3 text-left text-sm transition-colors hover:bg-gray-50",
                        sortBy === option.value
                          ? "bg-[rgba(39,124,120,0.08)] font-semibold text-(--color-primary-dark)"
                          : "text-gray-700",
                      )}
                      onClick={() => {
                        setSortBy(option.value);
                        setCurrentPage(1);
                        setActiveMenu(null);
                      }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="relative flex-1 sm:flex-initial" ref={filterMenuRef}>
              <span className="hidden text-sm text-gray-500 sm:inline">
                Category
              </span>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium sm:w-auto"
                onClick={() =>
                  setActiveMenu((current) =>
                    current === "filter" ? null : "filter",
                  )
                }
                aria-haspopup="menu"
                aria-expanded={activeMenu === "filter"}
              >
                {filterLabel} <Filter size={16} className="text-gray-500" />
              </button>

              {activeMenu === "filter" ? (
                <div className="absolute right-0 top-full z-20 mt-2 w-64 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
                  {[
                    { label: "All Transactions", value: "all" },
                    { label: "Income", value: "income" },
                    { label: "Expenses", value: "expense" },
                    ...availableCategories.map((category) => ({
                      label: category,
                      value: category,
                    })),
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={cn(
                        "block w-full px-4 py-3 text-left text-sm transition-colors hover:bg-gray-50",
                        filterBy === option.value
                          ? "bg-[rgba(39,124,120,0.08)] font-semibold text-(--color-primary-dark)"
                          : "text-gray-700",
                      )}
                      onClick={() => {
                        setFilterBy(option.value);
                        setCurrentPage(1);
                        setActiveMenu(null);
                      }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              ) : null}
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
              {pagedTransactions.length > 0 ? (
                pagedTransactions.map((transaction) => (
                  <tr
                    key={transaction.id}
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
                        {formatCurrency(
                          transaction.isPositive
                            ? transaction.amount
                            : -transaction.amount,
                        )}
                      </span>
                      <div className="mt-1 text-xs text-gray-500 sm:hidden">
                        {transaction.date}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-sm text-gray-500">
                    No transactions match your current search and filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-gray-500">
            Showing {startRow}-
            {endRow} of {visibleTransactions.length}
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))}
              disabled={safePage === 1}
            >
              <ChevronLeft size={16} /> Prev
            </button>

            <div className="hidden gap-2 sm:flex">
              {Array.from({ length: totalPages }, (_, index) => {
                const pageNumber = index + 1;
                const isActive = pageNumber === safePage;

                return (
                  <button
                    key={pageNumber}
                    type="button"
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-(--color-primary-dark) text-white"
                        : "border border-gray-200 text-gray-900 hover:bg-gray-50",
                    )}
                    onClick={() => setCurrentPage(pageNumber)}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {pageNumber}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() =>
                setCurrentPage((page) => Math.min(page + 1, totalPages))
              }
              disabled={safePage === totalPages}
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
