"use client";

import React, { useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";

type Pot = {
  title: string;
  saved: number;
  target: number;
  color: string;
};

type PotModalState =
  | { type: "create" }
  | { type: "edit"; index: number }
  | { type: "add"; index: number }
  | { type: "withdraw"; index: number }
  | { type: "menu"; index: number }
  | { type: "delete"; index: number }
  | null;

type PotForm = {
  title: string;
  target: string;
  color: string;
};

const potColors = [
  { name: "Green", value: "var(--color-accent-green)" },
  { name: "Cyan", value: "var(--color-accent-cyan)" },
  { name: "Yellow", value: "var(--color-accent-yellow)" },
  { name: "Navy", value: "var(--color-accent-navy)" },
  { name: "Purple", value: "var(--color-accent-purple)" },
  { name: "Red", value: "var(--color-accent-red)" },
];

const initialPots: Pot[] = [
  {
    title: "Savings",
    saved: 159,
    target: 2000,
    color: "var(--color-accent-green)",
  },
  {
    title: "Concert Ticket",
    saved: 110,
    target: 150,
    color: "var(--color-accent-navy)",
  },
  {
    title: "Gift",
    saved: 40,
    target: 60,
    color: "var(--color-accent-cyan)",
  },
  {
    title: "New Laptop",
    saved: 10,
    target: 1000,
    color: "var(--color-accent-yellow)",
  },
  {
    title: "Holiday",
    saved: 531,
    target: 1440,
    color: "var(--color-accent-purple)",
  },
];

const defaultPotForm: PotForm = {
  title: "",
  target: "",
  color: "var(--color-accent-green)",
};

export default function PotsPage() {
  const [pots, setPots] = useState(initialPots);
  const [modal, setModal] = useState<PotModalState>(null);
  const [potForm, setPotForm] = useState<PotForm>(defaultPotForm);
  const [amount, setAmount] = useState("");

  const openCreateModal = () => {
    setPotForm(defaultPotForm);
    setModal({ type: "create" });
  };

  const openEditModal = (index: number) => {
    const pot = pots[index];
    setPotForm({
      title: pot.title,
      target: String(pot.target),
      color: pot.color,
    });
    setModal({ type: "edit", index });
  };

  const openMoneyModal = (type: "add" | "withdraw", index: number) => {
    setAmount("");
    setModal({ type, index });
  };

  const openMenuModal = (index: number) => {
    setModal({ type: "menu", index });
  };

  const closeModal = () => {
    setModal(null);
    setPotForm(defaultPotForm);
    setAmount("");
  };

  const submitPot = () => {
    const target = Number(potForm.target);

    if (!potForm.title.trim() || Number.isNaN(target) || target <= 0) {
      return;
    }

    if (modal?.type === "edit") {
      setPots((current) =>
        current.map((pot, index) =>
          index === modal.index
            ? {
                ...pot,
                title: potForm.title.trim(),
                target,
                color: potForm.color,
              }
            : pot,
        ),
      );
    } else {
      setPots((current) => [
        {
          title: potForm.title.trim(),
          saved: 0,
          target,
          color: potForm.color,
        },
        ...current,
      ]);
    }

    closeModal();
  };

  const submitMoney = () => {
    const parsedAmount = Number(amount);
    const activeIndex =
      modal?.type === "add" || modal?.type === "withdraw" ? modal.index : null;

    if (
      Number.isNaN(parsedAmount) ||
      parsedAmount <= 0 ||
      activeIndex === null ||
      !modal
    ) {
      return;
    }

    setPots((current) =>
      current.map((pot, index) => {
        if (index !== activeIndex) {
          return pot;
        }

        return {
          ...pot,
          saved:
            modal.type === "add"
              ? pot.saved + parsedAmount
              : Math.max(pot.saved - parsedAmount, 0),
        };
      }),
    );

    closeModal();
  };

  const deletePot = () => {
    if (modal?.type !== "delete") {
      return;
    }

    setPots((current) => current.filter((_, index) => index !== modal.index));
    closeModal();
  };

  const modalPot =
    modal && modal.type !== "create" && modal.type !== "delete"
      ? pots[modal.index]
      : null;

  const footer =
    modal?.type === "delete" ? (
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={closeModal}>
          Cancel
        </Button>
        <Button
          onClick={deletePot}
          className="bg-[var(--color-accent-red)] hover:bg-[#ad3d2f]"
        >
          Delete Pot
        </Button>
      </div>
    ) : modal?.type === "menu" ? (
      <div className="flex flex-col gap-3">
        <Button variant="outline" onClick={() => openEditModal(modal.index)}>
          Edit Pot
        </Button>
        <Button
          variant="outline"
          onClick={() => setModal({ type: "delete", index: modal.index })}
          className="border-[rgba(201,71,54,0.24)] text-[var(--color-accent-red)] hover:bg-[rgba(201,71,54,0.08)]"
        >
          Delete Pot
        </Button>
      </div>
    ) : modal ? (
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={closeModal}>
          Cancel
        </Button>
        <Button
          onClick={
            modal.type === "create" || modal.type === "edit"
              ? submitPot
              : submitMoney
          }
        >
          {modal.type === "create"
            ? "Add Pot"
            : modal.type === "edit"
              ? "Save Changes"
              : modal.type === "add"
                ? "Confirm Addition"
                : "Confirm Withdrawal"}
        </Button>
      </div>
    ) : null;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-24 md:pb-6">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Pots</h1>
        <Button onClick={openCreateModal} className="px-5">
          + Add New Pot
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {pots.map((pot, index) => {
          const percentage = Math.min((pot.saved / pot.target) * 100, 100);

          return (
            <div
              key={`${pot.title}-${index}`}
              className="rounded-[20px] bg-white p-6 shadow-sm"
            >
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className="h-4 w-4 rounded-full"
                    style={{ backgroundColor: pot.color }}
                  />
                  <h2 className="text-xl font-bold text-gray-900">
                    {pot.title}
                  </h2>
                </div>
                <button
                  type="button"
                  className="text-gray-400 transition-colors hover:text-gray-600"
                  aria-label={`View actions for ${pot.title}`}
                  onClick={() => openMenuModal(index)}
                >
                  <MoreHorizontal size={20} />
                </button>
              </div>

              <div className="mb-4 flex items-end justify-between">
                <p className="mb-1 text-sm font-medium text-gray-500">
                  Total Saved
                </p>
                <p className="text-3xl font-bold tracking-tight text-gray-900">
                  ${pot.saved.toFixed(2)}
                </p>
              </div>

              <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-[var(--color-beige-bg)]">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-in-out"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: pot.color,
                  }}
                />
              </div>

              <div className="mb-6 flex items-center justify-between">
                <span className="text-xs font-medium text-gray-500">
                  {percentage.toFixed(1)}%
                </span>
                <span className="text-xs font-medium text-gray-500">
                  Target of ${pot.target}
                </span>
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => openMoneyModal("add", index)}
                  className="flex-1 rounded-[14px] bg-[var(--color-beige-bg)] py-3 text-sm font-bold text-gray-900 transition-colors hover:bg-gray-200"
                >
                  + Add Money
                </button>
                <button
                  type="button"
                  onClick={() => openMoneyModal("withdraw", index)}
                  className="flex-1 rounded-[14px] bg-[var(--color-beige-bg)] py-3 text-sm font-bold text-gray-900 transition-colors hover:bg-gray-200"
                >
                  Withdraw
                </button>
              </div>
            </div>
          );
        })}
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
            ? "Edit Pot"
            : modal?.type === "add"
              ? "Add Money"
              : modal?.type === "withdraw"
                ? "Withdraw Funds"
                : modal?.type === "delete"
                  ? "Delete Pot"
                  : modal?.type === "menu"
                    ? "Pot Actions"
                    : "Add New Pot"
        }
        description={
          modal?.type === "edit"
            ? "Update the details for this pot."
            : modal?.type === "add"
              ? "Add funds to this pot."
              : modal?.type === "withdraw"
                ? "Move money out of this pot."
                : modal?.type === "delete"
                  ? "This will remove the pot from your dashboard."
                  : modal?.type === "menu"
                    ? "Choose what you want to do with this pot."
                    : "Create a new savings pot and choose its theme."
        }
        footer={footer}
      >
        {modal?.type === "create" || modal?.type === "edit" ? (
          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-900">
                Pot Name
              </label>
              <Input
                value={potForm.title}
                onChange={(event) =>
                  setPotForm((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                placeholder="e.g. Vacation"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-900">
                Target Amount
              </label>
              <Input
                value={potForm.target}
                onChange={(event) =>
                  setPotForm((current) => ({
                    ...current,
                    target: event.target.value,
                  }))
                }
                inputMode="decimal"
                placeholder="0.00"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-900">
                Theme
              </label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {potColors.map((color) => {
                  const isActive = potForm.color === color.value;
                  return (
                    <button
                      key={color.value}
                      type="button"
                      onClick={() =>
                        setPotForm((current) => ({
                          ...current,
                          color: color.value,
                        }))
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
        ) : modal?.type === "menu" && modalPot ? (
          <div className="space-y-5">
            <div className="rounded-[18px] bg-[var(--color-beige-bg)] p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">
                Pot
              </p>
              <div className="mt-2 flex items-center justify-between">
                <div>
                  <p className="text-lg font-bold text-gray-900">
                    {modalPot.title}
                  </p>
                  <p className="text-sm text-gray-500">
                    Saved ${modalPot.saved.toFixed(2)} of ${modalPot.target}
                  </p>
                </div>
                <div
                  className="h-4 w-4 rounded-full"
                  style={{ backgroundColor: modalPot.color }}
                />
              </div>
            </div>
            <p className="text-sm leading-6 text-[#696868]">
              Edit the pot details or remove it from the dashboard.
            </p>
          </div>
        ) : modal?.type === "add" || modal?.type === "withdraw" ? (
          <div className="space-y-5">
            {modalPot ? (
              <div className="rounded-[18px] bg-[var(--color-beige-bg)] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">
                  Pot
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <div>
                    <p className="text-lg font-bold text-gray-900">
                      {modalPot.title}
                    </p>
                    <p className="text-sm text-gray-500">
                      Saved ${modalPot.saved.toFixed(2)} of ${modalPot.target}
                    </p>
                  </div>
                  <div
                    className="h-4 w-4 rounded-full"
                    style={{ backgroundColor: modalPot.color }}
                  />
                </div>
              </div>
            ) : null}

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-900">
                Amount
              </label>
              <Input
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                inputMode="decimal"
                placeholder="0.00"
              />
            </div>

            <p className="text-sm leading-6 text-[#696868]">
              {modal.type === "add"
                ? "This will increase the amount saved in the selected pot."
                : "This will reduce the amount saved in the selected pot."}
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
