"use client";

import { useState } from "react";
import { MoreHorizontal } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { potColorOptions } from "@/lib/constant";
import {
  closePotsModal,
  adjustPotFunds,
  openAddMoneyModal,
  openCreatePotModal,
  openDeletePotModal,
  openEditPotModal,
  openPotMenuModal,
  openWithdrawMoneyModal,
  persistPotChanges,
  removePotFromFirestore,
  setPotAmount,
  setPotColor,
  setPotTarget,
  setPotTitle,
} from "@/lib/store/features/pots/potsSlice";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { formatCurrency, cn } from "@/lib/utils";
import toast from "react-hot-toast";

export default function PotsPage() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth.user?.uid);
  const pots = useAppSelector((state) => state.pots.items);
  const modal = useAppSelector((state) => state.pots.modal);
  const potForm = useAppSelector((state) => state.pots.form);
  const amount = useAppSelector((state) => state.pots.amount);
  const finance = useAppSelector((state) => state.finance);
  const [pendingAction, setPendingAction] = useState<
    "create" | "money" | "delete" | null
  >(null);

  const modalPot =
    modal && modal.type !== "create" && modal.type !== "delete"
      ? pots[modal.index]
      : null;

  const isBusy = pendingAction !== null;

  const liveBalance =
    finance.openingBalance +
    finance.transactions.reduce(
      (acc, transaction) =>
        acc +
        (transaction.isPositive ? transaction.amount : -transaction.amount),
      0,
    );

  const handleSubmitPot = async () => {
    // Add and withdraw flows also move money in the main ledger.
    if (modal?.type === "add" || modal?.type === "withdraw") {
      const parsedAmount = Number(amount);

      if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
        toast.error("Please enter a valid amount.");
        return;
      }

      if (modal.type === "add" && parsedAmount > liveBalance) {
        toast.error("Not enough money in the main account.");
        return;
      }

      if (
        modal.type === "withdraw" &&
        modalPot &&
        parsedAmount > modalPot.saved
      ) {
        toast.error("You cannot withdraw more than the pot holds.");
        return;
      }

      if (!userId) {
        toast.error("You need to be signed in to update a pot.");
        return;
      }

      setPendingAction("money");

      try {
        await dispatch(
          adjustPotFunds({
            userId,
            direction: modal.type === "add" ? "add" : "withdraw",
          }),
        ).unwrap();
        toast.success(
          modal.type === "add" ? "Money added to pot." : "Money withdrawn.",
        );
      } finally {
        setPendingAction(null);
      }
      return;
    }

    const target = Number(potForm.target);

    if (!potForm.title.trim()) {
      toast.error("Please enter a pot name.");
      return;
    }

    if (Number.isNaN(target) || target <= 0) {
      toast.error("Please enter a valid target amount.");
      return;
    }

    if (!userId) {
      toast.error("You need to be signed in to save a pot.");
      return;
    }

    setPendingAction("create");

    try {
      await dispatch(persistPotChanges(userId)).unwrap();
      toast.success(modal?.type === "edit" ? "Pot updated." : "Pot added.");
    } finally {
      setPendingAction(null);
    }
  };

  const handleDeletePot = async () => {
    // Keep destructive actions explicit and visible to the user.
    if (!userId) {
      toast.error("You need to be signed in to delete a pot.");
      return;
    }

    setPendingAction("delete");

    try {
      await dispatch(removePotFromFirestore(userId)).unwrap();
      toast.success("Pot deleted.");
    } finally {
      setPendingAction(null);
    }
  };

  const footer =
    modal?.type === "delete" ? (
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button
          variant="outline"
          onClick={() => dispatch(closePotsModal())}
          disabled={isBusy}
        >
          Cancel
        </Button>
        <Button
          onClick={handleDeletePot}
          className="bg-(--color-accent-red) hover:bg-(--color-accent-red)/80"
          loading={pendingAction === "delete"}
          loadingLabel="Delete Pot"
        >
          Delete Pot
        </Button>
      </div>
    ) : modal?.type === "menu" ? (
      <div className="flex flex-col gap-3">
        <Button
          variant="outline"
          onClick={() => dispatch(openEditPotModal(modal.index))}
          disabled={isBusy}
        >
          Edit Pot
        </Button>
        <Button
          variant="outline"
          onClick={() => dispatch(openDeletePotModal())}
          className="border-(--color-accent-red)/30 bg-(--color-accent-red) hover:bg-(--color-accent-red)/10"
          disabled={isBusy}
        >
          Delete Pot
        </Button>
      </div>
    ) : modal ? (
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button
          variant="outline"
          onClick={() => dispatch(closePotsModal())}
          disabled={isBusy}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmitPot}
          loading={pendingAction === "money" || pendingAction === "create"}
          loadingLabel={
            modal.type === "create"
              ? "Add Pot"
              : modal.type === "edit"
                ? "Save Changes"
                : modal.type === "add"
                  ? "Confirm Addition"
                  : "Confirm Withdrawal"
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
        <h1 className="text-3xl font-bold text-(--color-text-primary)">Pots</h1>
        <Button
          onClick={() => dispatch(openCreatePotModal())}
          className="px-5"
          disabled={isBusy}
        >
          + Add New Pot
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {pots.length === 0 ? (
          <div className="rounded-[20px] bg-(--color-surface) p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-4 w-4 rounded-full bg-black" />
                <h2 className="text-xl font-bold text-(--color-text-primary)">
                  No pot has been added yet.
                </h2>
              </div>
            </div>

            <div className="mb-4 flex items-end justify-between">
              <p className="mb-1 text-sm font-medium text-(--color-text-muted)">
                Total Saved
              </p>
              <p className="text-3xl font-bold tracking-tight text-(--color-text-primary)">
                {formatCurrency(0)}
              </p>
            </div>

            <div className="mb-6 flex items-center justify-between">
              <span className="text-xs font-medium text-(--color-text-muted)">
                No target yet.
              </span>
            </div>

            <p className="text-sm leading-6 text-(--color-text-secondary)">
              Add your first pot to start setting aside money for a goal.
            </p>
          </div>
        ) : null}

        {pots.map((pot, index) => {
          const percentage = Math.min((pot.saved / pot.target) * 100, 100);

          return (
            <div
              key={`${pot.title}-${index}`}
              className="rounded-[20px] bg-(--color-surface) p-6 shadow-sm"
            >
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className="h-4 w-4 rounded-full"
                    style={{ backgroundColor: pot.color }}
                  />
                  <h2 className="text-xl font-bold text-(--color-text-primary)">
                    {pot.title}
                  </h2>
                </div>
                <button
                  type="button"
                  className="text-(--color-text-muted) transition-colors hover:text-(--color-text-secondary)"
                  aria-label={`View actions for ${pot.title}`}
                  onClick={() => dispatch(openPotMenuModal(index))}
                  disabled={isBusy}
                >
                  <MoreHorizontal size={20} />
                </button>
              </div>

              <div className="mb-4 flex items-end justify-between">
                <p className="mb-1 text-sm font-medium text-(--color-text-muted)">
                  Total Saved
                </p>
                <p className="text-3xl font-bold tracking-tight text-(--color-text-primary)">
                  {formatCurrency(pot.saved)}
                </p>
              </div>

              <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-(--color-surface-muted)">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-in-out"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: pot.color,
                  }}
                />
              </div>

              <div className="mb-6 flex items-center justify-between">
                <span className="text-xs font-medium text-(--color-text-muted)">
                  {percentage.toFixed(1)}%
                </span>
                <span className="text-xs font-medium text-(--color-text-muted)">
                  Target of {formatCurrency(pot.target)}
                </span>
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => dispatch(openAddMoneyModal(index))}
                  className="flex-1 rounded-[14px] bg-(--color-surface-muted) py-3 text-sm font-bold text-(--color-text-primary) transition-colors hover:bg-(--color-surface-muted) disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isBusy}
                >
                  + Add Money
                </button>
                <button
                  type="button"
                  onClick={() => dispatch(openWithdrawMoneyModal(index))}
                  className="flex-1 rounded-[14px] bg-(--color-surface-muted) py-3 text-sm font-bold text-(--color-text-primary) transition-colors hover:bg-(--color-surface-muted) disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isBusy}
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
            dispatch(closePotsModal());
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
              <label className="text-sm font-semibold text-(--color-text-primary)">
                Pot Name
              </label>
              <Input
                value={potForm.title}
                onChange={(event) => dispatch(setPotTitle(event.target.value))}
                placeholder="e.g. Vacation"
                disabled={isBusy}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-(--color-text-primary)">
                Target Amount
              </label>
              <Input
                value={potForm.target}
                onChange={(event) => dispatch(setPotTarget(event.target.value))}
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
                {potColorOptions.map((color) => {
                  const isActive = potForm.color === color.value;
                  return (
                    <button
                      key={color.value}
                      type="button"
                      onClick={() => dispatch(setPotColor(color.value))}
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
          </div>
        ) : modal?.type === "menu" && modalPot ? (
          <div className="space-y-5">
            <div className="rounded-[18px] bg-(--color-surface-muted) p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-(--color-text-muted)">
                Pot
              </p>
              <div className="mt-2 flex items-center justify-between">
                <div>
                  <p className="text-lg font-bold text-(--color-text-primary)">
                    {modalPot.title}
                  </p>
                  <p className="text-sm text-(--color-text-muted)">
                    Saved {formatCurrency(modalPot.saved)} of{" "}
                    {formatCurrency(modalPot.target)}
                  </p>
                </div>
                <div
                  className="h-4 w-4 rounded-full"
                  style={{ backgroundColor: modalPot.color }}
                />
              </div>
            </div>
            <p className="text-sm leading-6 text-(--color-text-secondary)">
              Edit the pot details or remove it from the dashboard.
            </p>
          </div>
        ) : modal?.type === "add" || modal?.type === "withdraw" ? (
          <div className="space-y-5">
            {modalPot ? (
              <div className="rounded-[18px] bg-(--color-surface-muted) p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-(--color-text-muted)">
                  Pot
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <div>
                    <p className="text-lg font-bold text-(--color-text-primary)">
                      {modalPot.title}
                    </p>
                    <p className="text-sm text-(--color-text-muted)">
                      Saved {formatCurrency(modalPot.saved)} of{" "}
                      {formatCurrency(modalPot.target)}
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
              <label className="text-sm font-semibold text-(--color-text-primary)">
                Amount
              </label>
              <Input
                value={amount}
                onChange={(event) => dispatch(setPotAmount(event.target.value))}
                inputMode="decimal"
                placeholder="0.00"
                disabled={isBusy}
              />
            </div>

            <p className="text-sm leading-6 text-(--color-text-secondary)">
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
