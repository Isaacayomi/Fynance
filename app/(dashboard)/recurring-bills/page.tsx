"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";

import { Check, ChevronDown, Search } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { addBill, deleteBill, updateBill } from "@/lib/firestore";
import { fetchBills, payBillOnFirestore } from "@/lib/store/features/bills/billsSlice";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { setRecurringBillsSearchTerm } from "@/lib/store/features/ui/uiSlice";
import { cn, formatCurrency } from "@/lib/utils";
import type { Bill } from "@/types";

type SortOption = "latest" | "oldest" | "amount-desc" | "amount-asc";
type FilterOption = "all" | "paid" | "due" | "upcoming";

type BillFormState = {
  name: string;
  date: string;
  amount: string;
};

type BillModalState =
  | { type: "create" }
  | { type: "edit"; billId: number }
  | { type: "delete"; billId: number }
  | null;

type PendingAction = "create" | "edit" | "delete" | null;

const SORT_OPTIONS: Array<{ label: string; value: SortOption }> = [
  { label: "Latest", value: "latest" },
  { label: "Oldest", value: "oldest" },
  { label: "Highest Amount", value: "amount-desc" },
  { label: "Lowest Amount", value: "amount-asc" },
];

const FILTER_OPTIONS: Array<{ label: string; value: FilterOption }> = [
  { label: "All Bills", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Due", value: "due" },
  { label: "Upcoming", value: "upcoming" },
];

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

function formatDateLabelToInput(value: string) {
  const parsed = new Date(value);

  if (!Number.isNaN(parsed.getTime())) {
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const day = String(parsed.getDate()).padStart(2, "0");

    return `${parsed.getFullYear()}-${month}-${day}`;
  }

  const [day, month, year] = value.split(" ");
  const monthIndex = MONTHS.indexOf(month as (typeof MONTHS)[number]);

  if (monthIndex < 0) {
    return getTodayInputValue();
  }

  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${day.padStart(2, "0")}`;
}

function createEmptyBillForm(): BillFormState {
  return {
    name: "",
    date: getTodayInputValue(),
    amount: "",
  };
}

function getBillStatusFromDate(value: string): Bill["status"] {
  const dueDate = new Date(`${value}T00:00:00`);

  if (Number.isNaN(dueDate.getTime())) {
    return "upcoming";
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return dueDate <= today ? "due" : "upcoming";
}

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
  const [modal, setModal] = useState<BillModalState>(null);
  const [form, setForm] = useState<BillFormState>(createEmptyBillForm());
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [payingBillId, setPayingBillId] = useState<number | null>(null);

  const sortMenuRef = useRef<HTMLDivElement>(null);
  const filterMenuRef = useRef<HTMLDivElement>(null);

  const selectedBill = useMemo(() => {
    if (!modal || modal.type === "create") {
      return null;
    }

    return (
      bills.find((bill) => bill.id === modal.billId) ??
      null
    );
  }, [bills, modal]);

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

  const filteredBills = useMemo(() => {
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
  }, [bills, filterBy, searchTerm, sortBy]);

  const totalPaid = filteredBills
    .filter((bill) => bill.status === "paid")
    .reduce((acc, bill) => acc + bill.amount, 0);
  const totalUpcoming = filteredBills
    .filter((bill) => bill.status === "upcoming")
    .reduce((acc, bill) => acc + bill.amount, 0);
  const totalDue = filteredBills
    .filter((bill) => bill.status === "due")
    .reduce((acc, bill) => acc + bill.amount, 0);

  const isBusy = pendingAction !== null || payingBillId !== null;

  const openCreateModal = () => {
    setForm(createEmptyBillForm());
    setModal({ type: "create" });
  };

  const openEditModal = (bill: Bill) => {
    if (bill.status === "paid") {
      toast.error("Paid bills cannot be edited.");
      return;
    }

    setForm({
      name: bill.name,
      date: formatDateLabelToInput(bill.date),
      amount: String(bill.amount),
    });
    setModal({ type: "edit", billId: bill.id });
  };

  const openDeleteModal = (billId: number) => {
    setModal({ type: "delete", billId });
  };

  const closeModal = () => {
    if (isBusy) {
      return;
    }

    setModal(null);
    setForm(createEmptyBillForm());
  };

  const handleSubmitBill = async () => {
    const normalizedName = form.name.trim();
    const parsedAmount = Number(form.amount);
    const formattedDate = formatDateInputToLabel(form.date);
    const derivedStatus = getBillStatusFromDate(form.date);

    if (!normalizedName) {
      toast.error("Please enter a bill name.");
      return;
    }

    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      toast.error("Please enter a valid bill amount.");
      return;
    }

    if (!formattedDate) {
      toast.error("Please choose a valid due date.");
      return;
    }

    if (!userId) {
      toast.error("You need to be signed in to save a bill.");
      return;
    }

    setPendingAction(modal?.type === "edit" ? "edit" : "create");

    try {
      if (modal?.type === "edit") {
        if (!selectedBill) {
          throw new Error("Unable to update that bill.");
        }

        if (selectedBill.status === "paid") {
          throw new Error("Paid bills cannot be edited.");
        }

        await updateBill(userId, selectedBill.id, {
          name: normalizedName,
          date: formattedDate,
          amount: parsedAmount,
          status: derivedStatus,
        });
      } else {
        await addBill(userId, {
          name: normalizedName,
          date: formattedDate,
          amount: parsedAmount,
          status: derivedStatus,
        });
      }

      await dispatch(fetchBills(userId)).unwrap();
      toast.success(modal?.type === "edit" ? "Bill updated." : "Bill added.");
      setModal(null);
      setForm(createEmptyBillForm());
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save bill.";
      toast.error(message);
    } finally {
      setPendingAction(null);
    }
  };

  const handleDeleteBill = async () => {
    if (!selectedBill) {
      toast.error("Unable to delete that bill.");
      return;
    }

    if (!userId) {
      toast.error("You need to be signed in to delete a bill.");
      return;
    }

    setPendingAction("delete");

    try {
      await deleteBill(userId, selectedBill.id);
      await dispatch(fetchBills(userId)).unwrap();
      toast.success("Bill deleted.");
      setModal(null);
      setForm(createEmptyBillForm());
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to delete bill.";
      toast.error(message);
    } finally {
      setPendingAction(null);
    }
  };

  const handlePayBill = async (billId: number) => {
    const bill = bills.find((entry) => entry.id === billId);

    if (!bill || bill.status === "paid") {
      return;
    }

    if (!userId) {
      toast.error("You need to be signed in to pay a bill.");
      return;
    }

    setPayingBillId(billId);

    try {
      await dispatch(payBillOnFirestore({ userId, billId })).unwrap();
      toast.success(`${bill.name} marked as paid.`);
    } finally {
      setPayingBillId(null);
    }
  };

  const sortLabel =
    SORT_OPTIONS.find((option) => option.value === sortBy)?.label ?? "Latest";
  const filterLabel =
    FILTER_OPTIONS.find((option) => option.value === filterBy)?.label ??
    "All Bills";

  const modalTitle =
    modal?.type === "delete"
      ? "Delete Bill"
      : modal?.type === "edit"
        ? "Edit Bill"
        : "Add New Bill";

  const modalDescription =
    modal?.type === "delete"
      ? "This will permanently remove the bill from your dashboard."
      : modal?.type === "edit"
        ? "Update the recurring bill details and save your changes."
        : "Create a new recurring bill and save it to your dashboard.";

  const selectedBillStatusLabel = selectedBill
    ? selectedBill.status === "paid"
      ? "Paid"
      : selectedBill.status === "due"
        ? "Due"
        : "Upcoming"
    : "";

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-20 md:pb-6">
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-(--color-text-primary)">Recurring Bills</h1>
        <Button onClick={openCreateModal} className="px-5" disabled={isBusy}>
          + Add New Bill
        </Button>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="w-full space-y-6 lg:w-1/3">
          <div className="flex items-center gap-4 rounded-xl bg-(--color-primary-dark) p-6 text-white shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-(--color-surface)/10">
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
                {formatCurrency(totalPaid + totalUpcoming + totalDue)}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-(--color-surface) p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-(--color-text-primary)">Summary</h2>
            <div className="space-y-4">
              <div className="flex justify-between border-b border-(--color-border-light) py-1 last:border-0">
                <span className="text-sm font-medium text-(--color-text-muted)">
                  Paid Bills
                </span>
                <span className="text-sm font-bold text-(--color-text-primary)">
                  {formatCurrency(totalPaid)}
                </span>
              </div>
              <div className="flex justify-between border-b border-(--color-border-light) py-1 last:border-0">
                <span className="text-sm font-medium text-(--color-text-muted)">
                  Total Upcoming
                </span>
                <span className="text-sm font-bold text-(--color-text-primary)">
                  {formatCurrency(totalUpcoming)}
                </span>
              </div>
              <div className="flex justify-between border-b border-(--color-border-light) py-1 last:border-0">
                <span className="text-sm font-medium text-(--color-accent-red)">
                  Due
                </span>
                <span className="text-sm font-bold text-(--color-accent-red)">
                  {formatCurrency(totalDue)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full rounded-xl bg-(--color-surface) p-6 shadow-sm lg:w-2/3">
          <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="relative w-full sm:max-w-xs">
              <span className="absolute inset-y-0 left-3 flex items-center text-(--color-text-muted)">
                <Search size={18} />
              </span>
              <input
                type="text"
                placeholder="Search bills"
                className="w-full rounded-lg border border-(--color-border) py-2 pl-10 pr-4 text-sm focus:border-(--color-primary-dark) focus:outline-none focus:ring-1 focus:ring-(--color-primary-dark)"
                value={searchTerm}
                onChange={(event) =>
                  dispatch(setRecurringBillsSearchTerm(event.target.value))
                }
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
                  <div className="absolute right-0 top-full z-20 mt-2 w-56 overflow-hidden rounded-xl border border-(--color-border) bg-(--color-surface) shadow-lg">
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
                <span className="hidden text-sm text-(--color-text-muted) sm:inline">
                  Filter by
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
                  {filterLabel} <ChevronDown size={16} className="text-(--color-text-muted)" />
                </button>

                {activeMenu === "filter" ? (
                  <div className="absolute right-0 top-full z-20 mt-2 w-56 overflow-hidden rounded-xl border border-(--color-border) bg-(--color-surface) shadow-lg">
                    {FILTER_OPTIONS.map((option) => (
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
                  <th className="w-2/5 pb-4 text-sm font-normal text-(--color-text-muted)">
                    Bill Title
                  </th>
                  <th className="w-1/5 pb-4 text-sm font-normal text-(--color-text-muted)">
                    Due Date
                  </th>
                  <th className="w-1/5 pb-4 text-right text-sm font-normal text-(--color-text-muted)">
                    Amount
                  </th>
                  <th className="w-1/5 pb-4 text-right text-sm font-normal text-(--color-text-muted)">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredBills.length > 0 ? (
                  filteredBills.map((bill) => (
                    <tr
                      key={bill.id}
                      className="border-b border-(--color-border-light) last:border-b-0"
                    >
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <PersonAvatar
                            name={bill.name}
                            size={40}
                            className="h-10 w-10 shrink-0"
                          />
                          <span className="text-sm font-bold text-(--color-text-primary)">
                            {bill.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-sm ${bill.status === "paid" ? "text-(--color-accent-green)" : bill.status === "due" ? "text-(--color-accent-red)" : "text-(--color-text-primary)"}`}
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
                          className={`text-sm font-bold ${bill.status === "due" ? "text-(--color-accent-red)" : "text-(--color-text-primary)"}`}
                        >
                          {formatCurrency(bill.amount)}
                        </span>
                        <div
                          className={`mt-1 text-xs font-medium ${bill.status === "paid" ? "text-(--color-accent-green)" : bill.status === "due" ? "text-(--color-accent-red)" : "text-(--color-text-muted)"}`}
                        >
                          {bill.status === "paid"
                            ? "Paid"
                            : bill.status === "due"
                              ? "Due"
                              : "Upcoming"}
                        </div>
                      </td>
                      <td className="py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            className="h-9 px-3 text-xs font-bold"
                            onClick={() => openEditModal(bill)}
                            disabled={isBusy || bill.status === "paid"}
                          >
                            {bill.status === "paid" ? "Paid" : "Edit"}
                          </Button>
                          <Button
                            type="button"
                            className="h-9 px-3 text-xs font-bold"
                            loading={payingBillId === bill.id}
                            loadingLabel="Pay bill"
                            disabled={bill.status === "paid" || isBusy}
                            onClick={() => handlePayBill(bill.id)}
                          >
                            {bill.status === "paid" ? "Paid" : "Pay bill"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-12 text-center text-sm text-(--color-text-muted)"
                    >
                      No bills match your current search and filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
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
        title={modalTitle}
        description={modalDescription}
        footer={
          modal?.type === "delete" ? (
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={closeModal} disabled={isBusy}>
                Cancel
              </Button>
              <Button
                onClick={handleDeleteBill}
                className="bg-(--color-accent-red) hover:bg-(--color-accent-red)/80"
                loading={pendingAction === "delete"}
                loadingLabel="Delete Bill"
              >
                Delete Bill
              </Button>
            </div>
          ) : (
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => {
                  if (modal?.type === "edit") {
                    openDeleteModal(modal.billId);
                  }
                }}
                className={cn(
                  "text-left text-sm font-semibold text-(--color-accent-red) transition-colors hover:brightness-75",
                  modal?.type === "edit" ? "block" : "hidden",
                )}
                disabled={isBusy}
              >
                Delete Bill
              </button>
              <div className="flex gap-3 sm:ml-auto">
                <Button variant="outline" onClick={closeModal} disabled={isBusy}>
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitBill}
                  loading={pendingAction === "create" || pendingAction === "edit"}
                  loadingLabel={
                    modal?.type === "edit" ? "Save Changes" : "Add Bill"
                  }
                >
                  {modal?.type === "edit" ? "Save Changes" : "Add Bill"}
                </Button>
              </div>
            </div>
          )
        }
      >
        {modal?.type === "delete" && selectedBill ? (
          <div className="space-y-5">
            <div className="rounded-[18px] bg-(--color-surface-muted) p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-(--color-text-muted)">
                Bill
              </p>
              <div className="mt-2 flex items-center justify-between gap-4">
                <div>
                  <p className="text-lg font-bold text-(--color-text-primary)">
                    {selectedBill.name}
                  </p>
                  <p className="text-sm text-(--color-text-muted)">
                    {selectedBill.date} - {selectedBillStatusLabel}
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className={`text-lg font-bold ${selectedBill.status === "due" ? "text-(--color-accent-red)" : "text-(--color-text-primary)"}`}
                  >
                    {formatCurrency(selectedBill.amount)}
                  </p>
                  <p className="text-xs text-(--color-text-muted)">Recurring payment</p>
                </div>
              </div>
            </div>
            <p className="text-sm leading-6 text-(--color-text-secondary)">
              This action will remove the bill from your dashboard and history.
            </p>
          </div>
        ) : modal?.type === "edit" ? (
          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-(--color-text-primary)">Bill Name</label>
              <Input
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({ ...current, name: event.target.value }))
                }
                placeholder="e.g. Internet"
                disabled={isBusy}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-(--color-text-primary)">Due Date</label>
              <Input
                type="date"
                value={form.date}
                onChange={(event) =>
                  setForm((current) => ({ ...current, date: event.target.value }))
                }
                disabled={isBusy}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-(--color-text-primary)">Amount</label>
              <Input
                value={form.amount}
                onChange={(event) =>
                  setForm((current) => ({ ...current, amount: event.target.value }))
                }
                inputMode="decimal"
                placeholder="0.00"
                disabled={isBusy}
              />
            </div>

          </div>
        ) : modal?.type === "create" ? (
          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-(--color-text-primary)">Bill Name</label>
              <Input
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({ ...current, name: event.target.value }))
                }
                placeholder="e.g. Internet"
                disabled={isBusy}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-(--color-text-primary)">Due Date</label>
              <Input
                type="date"
                value={form.date}
                onChange={(event) =>
                  setForm((current) => ({ ...current, date: event.target.value }))
                }
                disabled={isBusy}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-(--color-text-primary)">Amount</label>
              <Input
                value={form.amount}
                onChange={(event) =>
                  setForm((current) => ({ ...current, amount: event.target.value }))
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
