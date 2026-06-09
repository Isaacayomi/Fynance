"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { Check, ChevronDown, Search } from "@/components/icons";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { payBillOnFirestore } from "@/lib/store/features/bills/billsSlice";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { setRecurringBillsSearchTerm } from "@/lib/store/features/ui/uiSlice";
import { cn, formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

type SortOption = "latest" | "oldest" | "amount-desc" | "amount-asc";
type FilterOption = "all" | "paid" | "due-soon" | "upcoming";

const SORT_OPTIONS: Array<{ label: string; value: SortOption }> = [
  { label: "Latest", value: "latest" },
  { label: "Oldest", value: "oldest" },
  { label: "Highest Amount", value: "amount-desc" },
  { label: "Lowest Amount", value: "amount-asc" },
];

const FILTER_OPTIONS: Array<{ label: string; value: FilterOption }> = [
  { label: "All Bills", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Due Soon", value: "due-soon" },
  { label: "Upcoming", value: "upcoming" },
];

export default function RecurringBillsPage() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth.user?.uid);
  const searchTerm = useAppSelector(
    (state) => state.ui.recurringBillsSearchTerm,
  );
  const bills = useAppSelector((state) => state.bills.items);
  const [sortBy, setSortBy] = useState<SortOption>("latest");
  const [filterBy, setFilterBy] = useState<FilterOption>("all");
  const [activeMenu, setActiveMenu] = useState<"sort" | "filter" | null>(null);

  const sortMenuRef = useRef<HTMLDivElement>(null);
  const filterMenuRef = useRef<HTMLDivElement>(null);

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

  const filteredBills = useMemo(
    () => {
      const normalizedSearch = searchTerm.trim().toLowerCase();

      const searchedBills = bills.filter((bill) =>
        [bill.name, bill.date, bill.status]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch),
      );

      const statusFilteredBills = searchedBills.filter((bill) =>
        filterBy === "all" ? true : bill.status === filterBy,
      );

      return [...statusFilteredBills].sort((left, right) => {
        switch (sortBy) {
          case "oldest":
            return left.id - right.id;
          case "amount-desc":
            return right.amount - left.amount;
          case "amount-asc":
            return left.amount - right.amount;
          case "latest":
          default:
            return right.id - left.id;
        }
      });
    },
    [bills, filterBy, searchTerm, sortBy],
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

  const handlePayBill = async (billId: number) => {
    const index = bills.findIndex((entry) => entry.id === billId);
    const bill = bills[index];

    if (!bill || bill.status === "paid") {
      return;
    }

    if (!userId) {
      toast.error("You need to be signed in to pay a bill.");
      return;
    }

    await dispatch(payBillOnFirestore({ userId, billId })).unwrap();
    toast.success(`${bill.name} marked as paid.`);
  };

  const sortLabel =
    SORT_OPTIONS.find((option) => option.value === sortBy)?.label ?? "Latest";
  const filterLabel =
    FILTER_OPTIONS.find((option) => option.value === filterBy)?.label ??
    "All Bills";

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
                {formatCurrency(totalPaid + totalUpcoming + totalDueSoon)}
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
                  {formatCurrency(totalPaid)}
                </span>
              </div>
              <div className="flex justify-between border-b border-gray-100 py-1 last:border-0">
                <span className="text-sm font-medium text-gray-500">
                  Total Upcoming
                </span>
                <span className="text-sm font-bold text-gray-900">
                  {formatCurrency(totalUpcoming)}
                </span>
              </div>
              <div className="flex justify-between border-b border-gray-100 py-1 last:border-0">
                <span className="text-sm font-medium text-(--color-accent-red)">
                  Due Soon
                </span>
                <span className="text-sm font-bold text-(--color-accent-red)">
                  {formatCurrency(totalDueSoon)}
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
                Filter by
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
                {filterLabel} <ChevronDown size={16} className="text-gray-500" />
              </button>

              {activeMenu === "filter" ? (
                <div className="absolute right-0 top-full z-20 mt-2 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
                  {FILTER_OPTIONS.map((option) => (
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
                  <th className="w-2/5 pb-4 text-sm font-normal text-gray-500">
                    Bill Title
                  </th>
                  <th className="w-1/5 pb-4 text-sm font-normal text-gray-500">
                    Due Date
                  </th>
                  <th className="w-1/5 pb-4 text-right text-sm font-normal text-gray-500">
                    Amount
                  </th>
                  <th className="w-1/5 pb-4 text-right text-sm font-normal text-gray-500">
                    Action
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
                        {formatCurrency(bill.amount)}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <button
                        type="button"
                        className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-gray-900 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={bill.status === "paid"}
                        onClick={() => handlePayBill(bill.id)}
                      >
                        {bill.status === "paid" ? "Paid" : "Pay bill"}
                      </button>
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
