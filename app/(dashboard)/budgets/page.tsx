"use client";

import React, { useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";

type Budget = {
  name: string;
  value: number;
  maximum: number;
  color: string;
};

type BudgetModalState =
  | { type: "create" }
  | { type: "edit"; index: number }
  | { type: "delete"; index: number }
  | null;

type BudgetForm = {
  name: string;
  maximum: string;
  color: string;
};

const budgetColors = [
  { name: "Green", value: "var(--color-accent-green)" },
  { name: "Cyan", value: "var(--color-accent-cyan)" },
  { name: "Yellow", value: "var(--color-accent-yellow)" },
  { name: "Navy", value: "var(--color-accent-navy)" },
  { name: "Purple", value: "var(--color-accent-purple)" },
  { name: "Red", value: "var(--color-accent-red)" },
];

const initialBudgets: Budget[] = [
  {
    name: "Entertainment",
    value: 50,
    maximum: 50,
    color: "var(--color-accent-navy)",
  },
  {
    name: "Bills",
    value: 250,
    maximum: 750,
    color: "var(--color-accent-cyan)",
  },
  {
    name: "Dining Out",
    value: 75,
    maximum: 75,
    color: "var(--color-accent-yellow)",
  },
  {
    name: "Personal Care",
    value: 25,
    maximum: 100,
    color: "var(--color-accent-purple)",
  },
];

const defaultForm: BudgetForm = {
  name: "",
  maximum: "",
  color: "var(--color-accent-green)",
};

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState(initialBudgets);
  const [modal, setModal] = useState<BudgetModalState>(null);
  const [form, setForm] = useState<BudgetForm>(defaultForm);

  const totalSpent = budgets.reduce((acc, curr) => acc + curr.value, 0);
  const totalLimit = budgets.reduce((acc, curr) => acc + curr.maximum, 0);

  const openCreateModal = () => {
    setForm(defaultForm);
    setModal({ type: "create" });
  };

  const openEditModal = (index: number) => {
    const budget = budgets[index];
    setForm({
      name: budget.name,
      maximum: String(budget.maximum),
      color: budget.color,
    });
    setModal({ type: "edit", index });
  };

  const closeModal = () => {
    setModal(null);
    setForm(defaultForm);
  };

  const submitBudget = () => {
    const maximum = Number(form.maximum);

    if (!form.name.trim() || Number.isNaN(maximum) || maximum <= 0) {
      return;
    }

    if (modal?.type === "edit") {
      setBudgets((current) =>
        current.map((budget, index) =>
          index === modal.index
            ? {
                ...budget,
                name: form.name.trim(),
                maximum,
                color: form.color,
              }
            : budget,
        ),
      );
    } else {
      setBudgets((current) => [
        {
          name: form.name.trim(),
          value: 0,
          maximum,
          color: form.color,
        },
        ...current,
      ]);
    }

    closeModal();
  };

  const deleteBudget = () => {
    if (modal?.type !== "delete") {
      return;
    }

    setBudgets((current) =>
      current.filter((_, index) => index !== modal.index),
    );
    closeModal();
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-24 md:pb-6">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Budgets</h1>
        <Button onClick={openCreateModal} className="px-5">
          + Add New Budget
        </Button>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="w-full rounded-[20px] bg-white p-6 shadow-sm lg:sticky lg:top-6 lg:w-[40%] lg:self-start">
          <div className="relative mb-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={budgets}
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={0}
                  dataKey="value"
                  stroke="transparent"
                >
                  {budgets.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
              <p className="text-3xl font-bold text-gray-900">${totalSpent}</p>
              <p className="mt-1 text-sm text-gray-500">
                of ${totalLimit} limit
              </p>
            </div>
          </div>

          <h2 className="mb-4 text-lg font-bold text-gray-900">
            Spending Summary
          </h2>
          <div className="space-y-4">
            {budgets.map((budget) => (
              <div
                key={budget.name}
                className="flex items-center justify-between border-b border-gray-100 py-2 last:border-b-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="h-5 w-1 rounded-full"
                    style={{ backgroundColor: budget.color }}
                  />
                  <span className="text-sm font-medium text-gray-500">
                    {budget.name}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-900">
                    ${budget.value}
                  </span>
                  <span className="text-xs text-gray-400">
                    of ${budget.maximum}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full space-y-6 lg:w-[60%]">
          {budgets.map((budget, index) => {
            const progressPercentage = Math.min(
              (budget.value / budget.maximum) * 100,
              100,
            );

            return (
              <div
                key={`${budget.name}-${index}`}
                className="rounded-[20px] bg-white p-6 shadow-sm"
              >
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div
                      className="h-4 w-4 rounded-full"
                      style={{ backgroundColor: budget.color }}
                    />
                    <h2 className="text-xl font-bold text-gray-900">
                      {budget.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditModal(index)}
                    className="text-gray-400 transition-colors hover:text-gray-600"
                    aria-label={`Edit ${budget.name} budget`}
                  >
                    <MoreHorizontal size={20} />
                  </button>
                </div>

                <p className="mb-1 text-sm font-medium text-gray-500">
                  Maximum of ${budget.maximum}
                </p>
                <div className="mb-4 flex h-8 w-full items-center overflow-hidden rounded-[14px] bg-[var(--color-beige-bg)] p-1">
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
                    <p className="mb-1 text-xs font-medium text-gray-500">
                      Spent
                    </p>
                    <p className="text-sm font-bold text-gray-900">
                      ${budget.value}
                    </p>
                  </div>
                  <div className="border-l-4 border-[var(--color-beige-bg)] pl-3">
                    <p className="mb-1 text-xs font-medium text-gray-500">
                      Remaining
                    </p>
                    <p className="text-sm font-bold text-gray-900">
                      ${budget.maximum - budget.value}
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-[16px] bg-[var(--color-beige-bg)] p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-900">
                      Latest Spending
                    </h3>
                    <span className="text-xs font-medium text-gray-500">
                      See All
                    </span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="mt-1 flex items-center gap-3">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white">
                          <span className="text-xs font-bold text-gray-600">
                            S
                          </span>
                        </div>
                        <span className="text-xs font-bold text-gray-900">
                          Store / Service
                        </span>
                      </div>
                      <div className="mt-1 text-right">
                        <p className="text-xs font-bold text-gray-900">
                          -$15.00
                        </p>
                        <p className="text-[10px] text-gray-500">12 Aug 2024</p>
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
            closeModal();
          }
        }}
        title={
          modal?.type === "edit"
            ? "Edit Budget"
            : modal?.type === "delete"
              ? "Delete Budget"
              : "Add New Budget"
        }
        description={
          modal?.type === "delete"
            ? "This will remove the budget from your dashboard."
            : "Set a spending limit and theme for this budget."
        }
        footer={
          modal?.type === "delete" ? (
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={closeModal}>
                Cancel
              </Button>
              <Button
                onClick={deleteBudget}
                className="bg-[var(--color-accent-red)] hover:bg-[#ad3d2f]"
              >
                Delete Budget
              </Button>
            </div>
          ) : (
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => {
                  if (modal?.type === "edit") {
                    setModal({ type: "delete", index: modal.index });
                  }
                }}
                className={cn(
                  "text-left text-sm font-semibold text-[var(--color-accent-red)] transition-colors hover:text-[#ad3d2f]",
                  modal?.type === "edit" ? "block" : "hidden",
                )}
              >
                Delete Budget
              </button>
              <div className="flex gap-3 sm:ml-auto">
                <Button variant="outline" onClick={closeModal}>
                  Cancel
                </Button>
                <Button onClick={submitBudget}>
                  {modal?.type === "edit" ? "Save Changes" : "Add Budget"}
                </Button>
              </div>
            </div>
          )
        }
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-900">
              Budget Name
            </label>
            <Input
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({ ...current, name: event.target.value }))
              }
              placeholder="e.g. Dining Out"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-900">
              Maximum Spend
            </label>
            <Input
              value={form.maximum}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  maximum: event.target.value,
                }))
              }
              inputMode="decimal"
              placeholder="0.00"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-900">Theme</label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {budgetColors.map((color) => {
                const isActive = form.color === color.value;
                return (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() =>
                      setForm((current) => ({ ...current, color: color.value }))
                    }
                    className={cn(
                      "flex items-center gap-3 rounded-[14px] border px-3 py-3 text-left transition-all",
                      isActive
                        ? "border-[var(--color-accent-green)] bg-[rgba(39,124,120,0.08)]"
                        : "border-gray-200 hover:border-gray-300",
                    )}
                  >
                    <span
                      className="h-4 w-4 rounded-full"
                      style={{ backgroundColor: color.value }}
                    />
                    <span className="text-sm font-medium text-gray-900">
                      {color.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
