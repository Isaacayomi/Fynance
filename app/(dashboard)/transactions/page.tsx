"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Search,
} from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { addTransaction, deleteTransaction } from "@/lib/firestore";
import { downloadTransactionReport } from "@/lib/generatePdfReport";
import { fetchTransactions } from "@/lib/store/features/finance/financeSlice";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { setTransactionsSearchTerm } from "@/lib/store/features/ui/uiSlice";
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

type TransactionFormState = {
  name: string;
  category: string;
  date: string;
  amount: string;
  kind: "income" | "expense";
};

type TransactionModalState =
  | { type: "create" }
  | { type: "delete"; transactionId: string }
  | null;

type PendingAction = "create" | "delete" | null;

const SORT_OPTIONS: Array<{ label: string; value: SortOption }> = [
  { label: "Latest", value: "latest" },
  { label: "Oldest", value: "oldest" },
  { label: "Highest Amount", value: "amount-desc" },
  { label: "Lowest Amount", value: "amount-asc" },
];

function getTodayInputValue() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${now.getFullYear()}-${month}-${day}`;
}

function formatDateInputToLabel(value: string) {
  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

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

function createEmptyTransactionForm(): TransactionFormState {
  return {
    name: "",
    category: "",
    date: getTodayInputValue(),
    amount: "",
    kind: "expense",
  };
}

export default function TransactionsPage() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth.user?.uid);
  const user = useAppSelector((state) => state.auth.user);
  const searchTerm = useAppSelector((state) => state.ui.transactionsSearchTerm);
  const transactions = useAppSelector((state) => state.finance.transactions);
  const openingBalance = useAppSelector(
    (state) => state.finance.openingBalance,
  );

  const [sortBy, setSortBy] = useState<SortOption>("latest");
  const [filterBy, setFilterBy] = useState<FilterOption>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeMenu, setActiveMenu] = useState<"sort" | "filter" | null>(null);
  const [modal, setModal] = useState<TransactionModalState>(null);
  const [form, setForm] = useState<TransactionFormState>(
    createEmptyTransactionForm(),
  );
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [categorySuggestion, setCategorySuggestion] = useState<{
    category: string;
    reason: string;
  } | null>(null);
  const [isSuggestingCategory, setIsSuggestingCategory] = useState(false);
  const [ignoredSuggestionFor, setIgnoredSuggestionFor] = useState<
    string | null
  >(null);

  const sortMenuRef = useRef<HTMLDivElement>(null);
  const filterMenuRef = useRef<HTMLDivElement>(null);
  const downloadMenuRef = useRef<HTMLDivElement>(null);
  const [activeDownloadMenu, setActiveDownloadMenu] = useState(false);

  const availableCategories = useMemo(
    () =>
      Array.from(
        new Set(transactions.map((transaction) => transaction.category)),
      ).sort(),
    [transactions],
  );

  const selectedTransaction = useMemo(() => {
    if (!modal || modal.type === "create") {
      return null;
    }

    return (
      transactions.find(
        (transaction) => transaction.id === modal.transactionId,
      ) ?? null
    );
  }, [modal, transactions]);

  const suggestionQuery = useMemo(
    () =>
      [form.name.trim().toLowerCase(), form.amount.trim(), form.kind].join("|"),
    [form.amount, form.kind, form.name],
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

      if (
        downloadMenuRef.current &&
        !downloadMenuRef.current.contains(target)
      ) {
        setActiveDownloadMenu(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);

    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  useEffect(() => {
    if (
      modal?.type !== "create" ||
      form.name.trim().length < 3 ||
      form.category.trim() ||
      ignoredSuggestionFor === suggestionQuery
    ) {
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      setIsSuggestingCategory(true);

      try {
        const response = await fetch("/api/groq", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: "suggest-category",
            payload: {
              name: form.name.trim(),
              amount: form.amount,
              isPositive: form.kind === "income",
              existingCategories: availableCategories,
            },
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to fetch a category suggestion right now.");
        }

        const data = (await response.json()) as {
          suggestion?: { category: string; reason: string };
        };

        setCategorySuggestion(data.suggestion ?? null);
      } catch {
        if (controller.signal.aborted) {
          return;
        }

        setCategorySuggestion(null);
      } finally {
        if (!controller.signal.aborted) {
          setIsSuggestingCategory(false);
        }
      }
    }, 500);

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [
    availableCategories,
    form.amount,
    form.category,
    form.kind,
    form.name,
    ignoredSuggestionFor,
    modal?.type,
    suggestionQuery,
  ]);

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

    return [...filteredTransactions].sort((left, right) => {
      switch (sortBy) {
        case "oldest":
          return (
            parseTransactionDate(left.date) - parseTransactionDate(right.date)
          );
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
          return (
            parseTransactionDate(right.date) - parseTransactionDate(left.date)
          );
      }
    });
  }, [filterBy, searchTerm, sortBy, transactions]);

  const totalPages = Math.max(
    1,
    Math.ceil(visibleTransactions.length / PAGE_SIZE),
  );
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
  const isBusy = pendingAction !== null;
  const normalizedTransactionName = form.name.trim();
  const normalizedTransactionCategory = form.category.trim();
  const canShowCategorySuggestion =
    modal?.type === "create" &&
    normalizedTransactionName.length >= 3 &&
    !normalizedTransactionCategory &&
    ignoredSuggestionFor !== suggestionQuery;
  const normalizedCategorySuggestion =
    categorySuggestion?.category.trim() ?? "";

  const acceptCategorySuggestion = () => {
    if (!normalizedCategorySuggestion) {
      return;
    }

    setForm((current) => ({
      ...current,
      category: normalizedCategorySuggestion,
    }));
    setCategorySuggestion(null);
    setIgnoredSuggestionFor(null);
  };

  const ignoreCategorySuggestion = () => {
    if (!normalizedCategorySuggestion) {
      return;
    }

    setCategorySuggestion(null);
    setIgnoredSuggestionFor(suggestionQuery);
  };

  const openCreateModal = () => {
    setForm(createEmptyTransactionForm());
    setCategorySuggestion(null);
    setIsSuggestingCategory(false);
    setIgnoredSuggestionFor(null);
    setModal({ type: "create" });
  };

  const openDeleteModal = (transactionId: string) => {
    setModal({ type: "delete", transactionId });
  };

  const closeModal = () => {
    if (isBusy) {
      return;
    }

    setModal(null);
    setForm(createEmptyTransactionForm());
    setCategorySuggestion(null);
    setIsSuggestingCategory(false);
    setIgnoredSuggestionFor(null);
  };

  const handleSubmitTransaction = async () => {
    const normalizedName = form.name.trim();
    const normalizedCategory = form.category.trim();
    const parsedAmount = Number(form.amount);
    const formattedDate = formatDateInputToLabel(form.date);
    const isPositive = form.kind === "income";

    if (!normalizedName) {
      toast.error("Please enter a transaction name.");
      return;
    }

    if (!normalizedCategory) {
      toast.error("Please enter a transaction category.");
      return;
    }

    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      toast.error("Please enter a valid amount.");
      return;
    }

    if (!formattedDate) {
      toast.error("Please choose a valid transaction date.");
      return;
    }

    if (!userId) {
      toast.error("You need to be signed in to save a transaction.");
      return;
    }

    setPendingAction("create");

    try {
      await addTransaction(userId, {
        name: normalizedName,
        category: normalizedCategory,
        date: formattedDate,
        amount: parsedAmount,
        isPositive,
      });
      await dispatch(fetchTransactions(userId)).unwrap();
      toast.success("Transaction added.");
      setModal(null);
      setForm(createEmptyTransactionForm());
      setCategorySuggestion(null);
      setIsSuggestingCategory(false);
      setIgnoredSuggestionFor(null);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to save transaction.";
      toast.error(message);
    } finally {
      setPendingAction(null);
    }
  };

  const handleDeleteTransaction = async () => {
    if (!selectedTransaction) {
      toast.error("Unable to delete that transaction.");
      return;
    }

    if (!userId) {
      toast.error("You need to be signed in to delete a transaction.");
      return;
    }

    setPendingAction("delete");

    try {
      await deleteTransaction(userId, selectedTransaction.id);
      await dispatch(fetchTransactions(userId)).unwrap();
      toast.success("Transaction deleted.");
      setModal(null);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to delete transaction.";
      toast.error(message);
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-24 md:pb-6">
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-(--color-text-primary)">Transactions</h1>
        <div className="flex items-center gap-3">
          <div className="relative" ref={downloadMenuRef}>
            <Button
              type="button"
              variant="outline"
              className="px-2 sm:px-4"
              onClick={() => setActiveDownloadMenu((current) => !current)}
              disabled={isBusy}
            >
              <Download size={16} className="shrink-0" /> PDF
            </Button>
            {activeDownloadMenu ? (
              <div className="absolute right-0 top-full z-20 mt-2 min-w-[200px] overflow-hidden rounded-xl border border-(--color-border) bg-(--color-surface) shadow-lg">
                <button
                  type="button"
                  className="block w-full px-4 py-3 text-left text-sm text-(--color-text-secondary) transition-colors hover:bg-(--color-surface-muted)"
                  onClick={() => {
                    if (!userId) {
                      toast.error("You need to be signed in to download.");
                      return;
                    }
                    downloadTransactionReport({
                      transactions,
                      userDisplayName: user?.name ?? "User",
                      userEmail: user?.email ?? "",
                      openingBalance,
                      generatedAt: new Date().toLocaleString("en-GB"),
                    });
                    setActiveDownloadMenu(false);
                  }}
                >
                  All Transactions
                </button>
                <button
                  type="button"
                  className="block w-full px-4 py-3 text-left text-sm text-(--color-text-secondary) transition-colors hover:bg-(--color-surface-muted)"
                  onClick={() => {
                    if (!userId) {
                      toast.error("You need to be signed in to download.");
                      return;
                    }
                    downloadTransactionReport({
                      transactions: visibleTransactions,
                      userDisplayName: user?.name ?? "User",
                      userEmail: user?.email ?? "",
                      openingBalance,
                      generatedAt: new Date().toLocaleString("en-GB"),
                    });
                    setActiveDownloadMenu(false);
                  }}
                >
                  Current View (Filtered)
                </button>
              </div>
            ) : null}
          </div>
          <Button onClick={openCreateModal} className="px-2 sm:px-5" disabled={isBusy}>
            + Add New Transaction
          </Button>
        </div>
      </div>

      <div className="rounded-xl bg-(--color-surface) p-6 shadow-sm">
        <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="relative w-full sm:max-w-xs">
            <span className="absolute inset-y-0 left-3 flex items-center text-(--color-text-muted)">
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Search transaction"
              className="w-full rounded-lg border border-(--color-border) py-2 pl-10 pr-4 text-sm focus:border-(--color-text-primary) focus:outline-none focus:ring-1 focus:ring-(--color-text-primary)"
              value={searchTerm}
              onChange={(event) => {
                dispatch(setTransactionsSearchTerm(event.target.value));
                setCurrentPage(1);
              }}
            />
          </div>

          <div className="flex w-full gap-4 sm:w-auto">
            <div className="relative flex-1 sm:flex-initial" ref={sortMenuRef}>
              <span className="hidden text-sm text-(--color-text-muted) sm:inline">
                Sort by
              </span>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-(--color-border) px-4 py-2 text-sm font-medium sm:w-auto"
                onClick={() =>
                  setActiveMenu((current) =>
                    current === "sort" ? null : "sort",
                  )
                }
                aria-haspopup="menu"
                aria-expanded={activeMenu === "sort"}
                disabled={isBusy}
              >
                {sortLabel} <ChevronDown size={16} className="text-(--color-text-muted)" />
              </button>

              {activeMenu === "sort" ? (
                <div className="absolute left-0 top-full z-20 mt-2 min-w-[220px] overflow-hidden rounded-xl border border-(--color-border) bg-(--color-surface) shadow-lg">
                  {SORT_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={cn(
                        "block w-full px-4 py-3 text-left text-sm transition-colors hover:bg-(--color-surface-muted)",
                        sortBy === option.value
                          ? "bg-(--color-accent-green)/10 font-semibold text-(--color-primary-dark)"
                          : "text-(--color-text-secondary)",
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

            <div
              className="relative flex-1 sm:flex-initial"
              ref={filterMenuRef}
            >
              <span className="hidden text-sm text-(--color-text-muted) sm:inline">
                Category
              </span>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-(--color-border) px-4 py-2 text-sm font-medium sm:w-auto"
                onClick={() =>
                  setActiveMenu((current) =>
                    current === "filter" ? null : "filter",
                  )
                }
                aria-haspopup="menu"
                aria-expanded={activeMenu === "filter"}
                disabled={isBusy}
              >
                {filterLabel} <Filter size={16} className="text-(--color-text-muted)" />
              </button>

              {activeMenu === "filter" ? (
                <div className="absolute right-0 top-full z-20 mt-2 w-64 overflow-hidden rounded-xl border border-(--color-border) bg-(--color-surface) shadow-lg">
                  {[
                    { label: "All Transactions", value: "all" },
                    { label: "Income", value: "income" },
                    { label: "Expenses", value: "expense" },
                    ...Array.from(
                      new Set(
                        transactions.map((transaction) => transaction.category),
                      ),
                    )
                      .sort()
                      .map((category) => ({
                        label: category,
                        value: category,
                      })),
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={cn(
                        "block w-full px-4 py-3 text-left text-sm transition-colors hover:bg-(--color-surface-muted)",
                        filterBy === option.value
                          ? "bg-(--color-accent-green)/10 font-semibold text-(--color-primary-dark)"
                          : "text-(--color-text-secondary)",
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
              <tr className="border-b border-(--color-border) text-left">
                <th className="w-1/2 pb-4 text-sm font-normal text-(--color-text-muted)">
                  Recipient / Sender
                </th>
                <th className="hidden w-1/4 pb-4 text-sm font-normal text-(--color-text-muted) md:table-cell">
                  Category
                </th>
                <th className="hidden w-1/4 pb-4 text-sm font-normal text-(--color-text-muted) sm:table-cell">
                  Transaction Date
                </th>
                <th className="w-1/4 pb-4 text-right text-sm font-normal text-(--color-text-muted)">
                  Amount
                </th>
                <th className="w-1/5 pb-4 text-right text-sm font-normal text-(--color-text-muted)">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {pagedTransactions.length > 0 ? (
                pagedTransactions.map((transaction) => (
                  <tr
                    key={transaction.id}
                    className="border-b border-(--color-border-light) last:border-b-0"
                  >
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <PersonAvatar
                          name={transaction.name}
                          size={40}
                          className="h-10 w-10 shrink-0"
                        />
                        <span className="text-sm font-bold text-(--color-text-primary)">
                          {transaction.name}
                        </span>
                      </div>
                    </td>
                    <td className="hidden py-4 md:table-cell">
                      <span className="text-sm text-(--color-text-muted)">
                        {transaction.category}
                      </span>
                    </td>
                    <td className="hidden py-4 sm:table-cell">
                      <span className="text-sm text-(--color-text-muted)">
                        {transaction.date}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <span
                        className={`text-sm font-bold ${transaction.isPositive ? "text-(--color-accent-green)" : "text-(--color-text-primary)"}`}
                      >
                        {formatCurrency(
                          transaction.isPositive
                            ? transaction.amount
                            : -transaction.amount,
                        )}
                      </span>
                      <div className="mt-1 text-xs text-(--color-text-muted) sm:hidden">
                        {transaction.date}
                      </div>
                    </td>
                    <td className="py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => openDeleteModal(transaction.id)}
                          className="h-9 px-3 text-xs text-(--color-accent-red) hover:bg-(--color-accent-red)/10 hover:text-(--color-accent-red)"
                          disabled={isBusy}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="py-12 text-center text-sm text-(--color-text-muted)"
                  >
                    No transactions match your current search and filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-(--color-border-light) pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-(--color-text-muted)">
            Showing {startRow}-{endRow} of {visibleTransactions.length}
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              className="flex items-center gap-2 rounded-lg border border-(--color-border) px-4 py-2 text-sm font-medium text-(--color-text-primary) transition-colors hover:bg-(--color-surface-muted) disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))}
              disabled={safePage === 1 || isBusy}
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
                        : "border border-(--color-border) text-(--color-text-primary) hover:bg-(--color-surface-muted)",
                    )}
                    onClick={() => setCurrentPage(pageNumber)}
                    aria-current={isActive ? "page" : undefined}
                    disabled={isBusy}
                  >
                    {pageNumber}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="flex items-center gap-2 rounded-lg border border-(--color-border) px-4 py-2 text-sm font-medium text-(--color-text-primary) transition-colors hover:bg-(--color-surface-muted) disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() =>
                setCurrentPage((page) => Math.min(page + 1, totalPages))
              }
              disabled={safePage === totalPages || isBusy}
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <Modal
        open={Boolean(modal)}
        onOpenChange={(open) => {
          if (!open) {
            closeModal();
          }
        }}
        title={
          modal?.type === "delete"
            ? "Delete Transaction"
            : "Add New Transaction"
        }
        description={
          modal?.type === "delete"
            ? "This will permanently remove the transaction from your dashboard."
            : "Create a new transaction and save it to your ledger."
        }
        footer={
          modal?.type === "delete" ? (
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={closeModal} disabled={isBusy}>
                Cancel
              </Button>
              <Button
                onClick={handleDeleteTransaction}
                className="bg-(--color-accent-red) hover:bg-(--color-accent-red)/80"
                loading={pendingAction === "delete"}
                loadingLabel="Delete Transaction"
              >
                Delete Transaction
              </Button>
            </div>
          ) : (
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={closeModal} disabled={isBusy}>
                Cancel
              </Button>
              <Button
                onClick={handleSubmitTransaction}
                loading={pendingAction === "create"}
                loadingLabel="Add Transaction"
              >
                Add Transaction
              </Button>
            </div>
          )
        }
      >
        {modal?.type === "delete" && selectedTransaction ? (
          <div className="space-y-5">
            <div className="rounded-[18px] bg-(--color-beige-bg) p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-(--color-text-muted)">
                Transaction
              </p>
              <div className="mt-2 flex items-center justify-between gap-4">
                <div>
                  <p className="text-lg font-bold text-(--color-text-primary)">
                    {selectedTransaction.name}
                  </p>
                  <p className="text-sm text-(--color-text-muted)">
                    {selectedTransaction.category} - {selectedTransaction.date}
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className={`text-lg font-bold ${selectedTransaction.isPositive ? "text-(--color-accent-green)" : "text-(--color-text-primary)"}`}
                  >
                    {formatCurrency(
                      selectedTransaction.isPositive
                        ? selectedTransaction.amount
                        : -selectedTransaction.amount,
                    )}
                  </p>
                  <p className="text-xs text-(--color-text-muted)">
                    {selectedTransaction.isPositive ? "Income" : "Expense"}
                  </p>
                </div>
              </div>
            </div>
            <p className="text-sm leading-6 text-(--color-text-secondary)">
              This action will remove the transaction from your ledger and the
              overview totals.
            </p>
          </div>
        ) : modal?.type === "create" ? (
          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-(--color-text-primary)">
                Transaction Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setForm((current) => ({ ...current, kind: "income" }))
                  }
                  className={cn(
                    "rounded-[14px] border px-3 py-3 text-sm font-semibold transition-all",
                    form.kind === "income"
                      ? "border-(--color-accent-green) bg-(--color-accent-green)/10 text-(--color-primary-dark)"
                      : "border-(--color-border) text-(--color-text-primary) hover:border-(--color-border)",
                  )}
                  disabled={isBusy}
                >
                  Income
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setForm((current) => ({ ...current, kind: "expense" }))
                  }
                  className={cn(
                    "rounded-[14px] border px-3 py-3 text-sm font-semibold transition-all",
                    form.kind === "expense"
                      ? "border-(--color-accent-green) bg-(--color-accent-green)/10 text-(--color-primary-dark)"
                      : "border-(--color-border) text-(--color-text-primary) hover:border-(--color-border)",
                  )}
                  disabled={isBusy}
                >
                  Expense
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-(--color-text-primary)">
                Name
              </label>
              <Input
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                placeholder="e.g. Grocery Store"
                disabled={isBusy}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-(--color-text-primary)">
                Category
              </label>
              <Input
                value={form.category}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    category: event.target.value,
                  }))
                }
                list="transaction-categories"
                placeholder="e.g. Dining Out"
                disabled={isBusy}
              />
              <datalist id="transaction-categories">
                {availableCategories.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </div>

            {canShowCategorySuggestion && normalizedCategorySuggestion ? (
              <div className="rounded-2xl border border-(--color-accent-green)/20 bg-(--color-accent-green)/8 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-(--color-text-muted)">
                  Category suggestion
                </p>
                <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-(--color-text-primary)">
                      {normalizedCategorySuggestion}
                    </p>
                    <p className="text-sm leading-6 text-(--color-text-secondary)">
                      {categorySuggestion?.reason}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="h-9 px-3 text-xs"
                      onClick={acceptCategorySuggestion}
                      disabled={isBusy}
                    >
                      Use suggestion
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="h-9 px-3 text-xs"
                      onClick={ignoreCategorySuggestion}
                      disabled={isBusy}
                    >
                      Ignore
                    </Button>
                  </div>
                </div>
              </div>
            ) : canShowCategorySuggestion && isSuggestingCategory ? (
              <p className="text-sm text-(--color-text-muted)">
                Finding a category suggestion...
              </p>
            ) : null}

            <div className="space-y-2">
              <label className="text-sm font-semibold text-(--color-text-primary)">
                Date
              </label>
              <Input
                type="date"
                value={form.date}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    date: event.target.value,
                  }))
                }
                disabled={isBusy}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-(--color-text-primary)">
                Amount
              </label>
              <Input
                value={form.amount}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    amount: event.target.value,
                  }))
                }
                inputMode="decimal"
                placeholder="0.00"
                disabled={isBusy}
              />
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
