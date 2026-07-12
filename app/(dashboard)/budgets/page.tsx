"use client";

import { useState } from "react";
import { Pie, PieChart, Tooltip } from "recharts";
import toast from "react-hot-toast";

import { MoreHorizontal } from "@/components/icons";
import { PieShape } from "@/components/charts/pie-shape";
import { PieTooltip } from "@/components/charts/pie-tooltip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { formatCompactCurrency, formatCurrency } from "@/lib/utils";
import {
  adjustBudgetSpend,
  closeBudgetsModal,
  openCreateBudgetModal,
  openDeleteBudgetModal,
  openEditBudgetModal,
  openSpendModal,
  persistBudgetChanges,
  setBudgetAmount,
  setBudgetColor,
  setBudgetMaximum,
  setBudgetName,
  removeBudgetFromFirestore,
} from "@/lib/store/features/budgets/budgetsSlice";
import { budgetColorOptions } from "@/lib/constant";

export default function BudgetsPage() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth.user?.uid);
  const budgets = useAppSelector((state) => state.budgets.items);
  const modal = useAppSelector((state) => state.budgets.modal);
  const form = useAppSelector((state) => state.budgets.form);
  const amount = useAppSelector((state) => state.budgets.amount);
  const [pendingAction, setPendingAction] = useState<
    "create" | "spend" | "delete" | null
  >(null);

  const pieData = budgets.map((entry) => ({
    ...entry,
    fill: entry.color,
  }));

  const totalSpent = budgets.reduce((acc, curr) => acc + curr.value, 0);
  const totalLimit = budgets.reduce(
    (acc, curr) => acc + curr.maximum,
    0,
  );
  const hasBudgetChartData = pieData.length > 0 && totalSpent > 0;

  const isBusy = pendingAction !== null;

  const handleSubmitBudget = async () => {
    // Validate on the client before dispatching the reducer mutation.
    const maximum = Number(form.maximum);

    if (!form.name.trim()) {
      toast.error("Please enter a budget name.");
      return;
    }

    if (Number.isNaN(maximum) || maximum <= 0) {
      toast.error("Please enter a valid maximum spend.");
      return;
    }

    if (!userId) {
      toast.error("You need to be signed in to save a budget.");
      return;
    }

    setPendingAction("create");

    try {
      await dispatch(persistBudgetChanges(userId)).unwrap();
      toast.success(modal?.type === "edit" ? "Budget updated." : "Budget added.");
    } finally {
      setPendingAction(null);
    }
  };

  const handleDeleteBudget = async () => {
    // Deletions are immediate, so show confirmation right after dispatch.
    if (!userId) {
      toast.error("You need to be signed in to delete a budget.");
      return;
    }

    setPendingAction("delete");

    try {
      await dispatch(removeBudgetFromFirestore(userId)).unwrap();
      toast.success("Budget deleted.");
    } finally {
      setPendingAction(null);
    }
  };

  const handleSubmitBudgetSpend = async () => {
    const parsedAmount = Number(amount);

    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      toast.error("Please enter a valid amount.");
      return;
    }

    if (!userId) {
      toast.error("You need to be signed in to update a budget.");
      return;
    }

    setPendingAction("spend");

    try {
      await dispatch(adjustBudgetSpend(userId)).unwrap();
      toast.success("Budget spending updated.");
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-24 md:pb-6">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-(--color-text-primary)">Budgets</h1>
        <Button
          onClick={() => dispatch(openCreateBudgetModal())}
          className="px-5"
          disabled={isBusy}
        >
          + Add New Budget
        </Button>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="w-full rounded-[20px] bg-(--color-surface) p-6 shadow-sm lg:sticky lg:top-6 lg:w-[40%] lg:self-start">
          <div className="relative mb-6 flex h-64 items-center justify-center">
            {hasBudgetChartData ? (
              <PieChart width={256} height={256}>
                  <Tooltip content={<PieTooltip />} cursor={false} />
                  <Pie
                    data={pieData}
                    nameKey="name"
                    innerRadius={80}
                    outerRadius={110}
                    paddingAngle={0}
                    dataKey="value"
                    shape={PieShape}
                  />
                </PieChart>
            ) : (
              <div className="flex h-[256px] w-[256px] items-center justify-center rounded-full border-8 border-dashed border-(--color-border) bg-white/50 text-center">
                <div className="flex flex-col items-center gap-2 px-6">
                  <p className="text-3xl font-bold tracking-tight text-(--color-text-primary)">
                    {formatCompactCurrency(totalSpent)}
                  </p>
                  <div>
                    <p className="text-sm font-semibold text-(--color-text-primary)">
                      No budget yet
                    </p>
                    <p className="mt-1 text-xs text-(--color-text-muted)">
                      Add a budget to see the chart here.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {hasBudgetChartData ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 text-center">
                <div className="max-w-[11rem] rounded-full bg-white/80 px-4 py-3 shadow-sm backdrop-blur-sm">
                  <p className="text-2xl font-bold leading-none text-(--color-text-primary) sm:text-3xl">
                    {formatCompactCurrency(totalSpent)}
                  </p>
                  <p className="mt-1 text-[11px] leading-tight text-(--color-text-muted) sm:text-xs">
                    of {formatCompactCurrency(totalLimit)} limit
                  </p>
                </div>
              </div>
            ) : null}
          </div>

          <h2 className="mb-4 text-lg font-bold text-(--color-text-primary)">
            Spending Summary
          </h2>
          <div className="space-y-4">
            {budgets.map((budget) => (
              <div
                key={budget.name}
                className="flex items-center justify-between border-b border-(--color-border-light) py-2 last:border-b-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="h-5 w-1 rounded-full"
                    style={{ backgroundColor: budget.color }}
                  />
                  <span className="text-sm font-medium text-(--color-text-muted)">
                    {budget.name}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-(--color-text-primary)">
                    {formatCurrency(budget.value)}
                  </span>
                  <span className="text-xs text-(--color-text-muted)">
                    of {formatCurrency(budget.maximum)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full space-y-6 lg:w-[60%]">
          {budgets.map((budget, index) => {
            const progressPercentage =
              budget.maximum > 0
                ? Math.min((budget.value / budget.maximum) * 100, 100)
                : 0;

            return (
              <div
                key={`${budget.name}-${index}`}
                className="rounded-[20px] bg-(--color-surface) p-6 shadow-sm"
              >
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div
                      className="h-4 w-4 rounded-full"
                      style={{ backgroundColor: budget.color }}
                    />
                    <h2 className="text-xl font-bold text-(--color-text-primary)">
                      {budget.name}
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => dispatch(openSpendModal(index))}
                      className="h-9 px-3 text-sm"
                      disabled={isBusy}
                    >
                      + Spent
                    </Button>
                    <button
                      type="button"
                      onClick={() => dispatch(openEditBudgetModal(index))}
                      className="text-(--color-text-muted) transition-colors hover:text-(--color-text-secondary)"
                      aria-label={`Edit ${budget.name} budget`}
                      disabled={isBusy}
                    >
                      <MoreHorizontal size={20} />
                    </button>
                  </div>
                </div>

                <p className="mb-1 text-sm font-medium text-(--color-text-muted)">
                  Maximum of {formatCurrency(budget.maximum)}
                </p>
                <div className="mb-4 flex h-8 w-full items-center overflow-hidden rounded-[14px] border-(--color-beige-bg) p-1">
                  <div
                    className="h-full rounded-[10px] transition-all duration-500 ease-in-out"
                    style={{
                      width: `${progressPercentage}%`,
                      backgroundColor: budget.color,
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div
                    className="border-l-4 pl-3"
                    style={{ borderLeftColor: budget.color }}
                  >
                    <p className="mb-1 text-xs font-medium text-(--color-text-muted)">
                      Spent
                    </p>
                    <p className="text-sm font-bold text-(--color-text-primary)">
                      {formatCurrency(budget.value)}
                    </p>
                  </div>
                  <div className="border-l-4 border-(--color-beige-bg) pl-3">
                    <p className="mb-1 text-xs font-medium text-(--color-text-muted)">
                      Remaining
                    </p>
                    <p className="text-sm font-bold text-(--color-text-primary)">
                      {formatCurrency(budget.maximum - budget.value)}
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border-(--color-beige-bg) p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-(--color-text-primary)">
                      Latest Spending
                    </h3>
                    <span className="text-xs font-medium text-(--color-text-muted)">
                      See All
                    </span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="mt-1 flex items-center gap-3">
                        <PersonAvatar
                          name="Store / Service"
                          size={24}
                          className="h-6 w-6"
                        />
                        <span className="text-xs font-bold text-(--color-text-primary)">
                          Store / Service
                        </span>
                      </div>
                      <div className="mt-1 text-right">
                        <p className="text-xs font-bold text-(--color-text-primary)">
                          {formatCurrency(-15)}
                        </p>
                        <p className="text-[10px] text-(--color-text-muted)">12 Aug 2024</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal
        open={Boolean(modal)}
        onOpenChange={(open) => {
          if (!open) {
            dispatch(closeBudgetsModal());
          }
        }}
        title={
          modal?.type === "edit"
            ? "Edit Budget"
            : modal?.type === "spend"
              ? "Add Budget Spend"
            : modal?.type === "delete"
              ? "Delete Budget"
              : "Add New Budget"
        }
        description={
          modal?.type === "delete"
            ? "This will remove the budget from your dashboard."
            : modal?.type === "spend"
              ? "Enter how much has been spent against this budget."
            : "Set a spending limit and theme for this budget."
        }
        footer={
          modal?.type === "delete" ? (
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                onClick={() => dispatch(closeBudgetsModal())}
                disabled={isBusy}
              >
                Cancel
              </Button>
              <Button
                onClick={handleDeleteBudget}
                className="bg-(--color-accent-red) hover:bg-(--color-accent-red)/80"
                loading={pendingAction === "delete"}
                loadingLabel="Delete Budget"
              >
                Delete Budget
              </Button>
            </div>
          ) : modal?.type === "spend" ? (
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                onClick={() => dispatch(closeBudgetsModal())}
                disabled={isBusy}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmitBudgetSpend}
                loading={pendingAction === "spend"}
                loadingLabel="Save Spend"
              >
                Save Spend
              </Button>
            </div>
          ) : (
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => dispatch(openDeleteBudgetModal())}
                className={cn(
                  "text-left text-sm font-semibold text-(--color-accent-red) transition-colors hover:brightness-75",
                  modal?.type === "edit" ? "block" : "hidden",
                )}
                disabled={isBusy}
              >
                Delete Budget
              </button>
              <div className="flex gap-3 sm:ml-auto">
                <Button
                  variant="outline"
                  onClick={() => dispatch(closeBudgetsModal())}
                  disabled={isBusy}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitBudget}
                  loading={pendingAction === "create"}
                  loadingLabel={modal?.type === "edit" ? "Save Changes" : "Add Budget"}
                >
                  {modal?.type === "edit" ? "Save Changes" : "Add Budget"}
                </Button>
              </div>
            </div>
          )
        }
      >
        <div className="space-y-5">
          {modal?.type === "spend" ? (
            <div className="space-y-2">
              <label className="text-sm font-semibold text-(--color-text-primary)">
                Amount Spent
              </label>
              <Input
                value={amount}
                onChange={(event) =>
                  dispatch(setBudgetAmount(event.target.value))
                }
                inputMode="decimal"
                placeholder="0.00"
                disabled={isBusy}
              />
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-(--color-text-primary)">
                  Budget Name
                </label>
                <Input
                  value={form.name}
                  onChange={(event) =>
                    dispatch(setBudgetName(event.target.value))
                  }
                  placeholder="e.g. Dining Out"
                  disabled={isBusy}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-(--color-text-primary)">
                  Maximum Spend
                </label>
                <Input
                  value={form.maximum}
                  onChange={(event) =>
                    dispatch(setBudgetMaximum(event.target.value))
                  }
                  inputMode="decimal"
                  placeholder="0.00"
                  disabled={isBusy}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-(--color-text-primary)">
                  Theme
                </label>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {budgetColorOptions.map((color) => {
                    const isActive = form.color === color.value;
                    return (
                      <button
                        key={color.value}
                        type="button"
                        onClick={() => dispatch(setBudgetColor(color.value))}
                        className={cn(
                          "flex items-center gap-3 rounded-[14px] border px-3 py-3 text-left transition-all",
                          isActive
                            ? "border-(--color-accent-green) bg-(--color-accent-green)/10"
                            : "border-(--color-border) hover:border-(--color-border)",
                        )}
                        disabled={isBusy}
                      >
                        <span
                          className="h-4 w-4 rounded-full"
                          style={{ backgroundColor: color.value }}
                        />
                        <span className="text-sm font-medium text-(--color-text-primary)">
                          {color.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}
