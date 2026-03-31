"use client";

import { MoreHorizontal } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { useLoading } from "@/lib/hooks/use-loading";
import {
  closePotsModal,
  deletePotItem,
  openAddMoneyModal,
  openCreatePotModal,
  openDeletePotModal,
  openEditPotModal,
  openPotMenuModal,
  openWithdrawMoneyModal,
  setPotAmount,
  setPotColor,
  setPotTarget,
  setPotTitle,
  submitPotItem,
  submitPotMoney,
} from "@/lib/store/features/pots/potsSlice";
import { potColorOptions } from "@/lib/constant";

export default function PotsPage() {
  const isLoading = useLoading();
  const dispatch = useAppDispatch();
  const pots = useAppSelector((state) => state.pots.items);
  const modal = useAppSelector((state) => state.pots.modal);
  const potForm = useAppSelector((state) => state.pots.form);
  const amount = useAppSelector((state) => state.pots.amount);

  const modalPot =
    modal && modal.type !== "create" && modal.type !== "delete"
      ? pots[modal.index]
      : null;

  const handleSubmitPot = () => {
    // The same button handles both pot edits and money transfers.
    if (modal?.type === "add" || modal?.type === "withdraw") {
      const parsedAmount = Number(amount);

      if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
        toast.error("Please enter a valid amount.");
        return;
      }

      dispatch(submitPotMoney());
      toast.success(
        modal.type === "add" ? "Money added to pot." : "Money withdrawn.",
      );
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

    dispatch(submitPotItem());
    toast.success(modal?.type === "edit" ? "Pot updated." : "Pot added.");
  };

  const handleDeletePot = () => {
    // Keep destructive actions explicit and visible to the user.
    dispatch(deletePotItem());
    toast.success("Pot deleted.");
  };

  const footer =
    modal?.type === "delete" ? (
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={() => dispatch(closePotsModal())}>
          Cancel
        </Button>
        <Button
          onClick={handleDeletePot}
          className="bg-(--color-accent-red) hover:bg-[#ad3d2f]"
        >
          Delete Pot
        </Button>
      </div>
    ) : modal?.type === "menu" ? (
      <div className="flex flex-col gap-3">
        <Button
          variant="outline"
          onClick={() => dispatch(openEditPotModal(modal.index))}
        >
          Edit Pot
        </Button>
        <Button
          variant="outline"
          onClick={() => dispatch(openDeletePotModal())}
          className="border-[rgba(201,71,54,0.24)] bg-(--color-accent-red) hover:bg-[rgba(201,71,54,0.08)]"
        >
          Delete Pot
        </Button>
      </div>
    ) : modal ? (
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={() => dispatch(closePotsModal())}>
          Cancel
        </Button>
        <Button onClick={handleSubmitPot}>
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

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-6 pb-24 md:pb-6">
        <div className="mb-8 flex items-center justify-between">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-40 rounded-lg" />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-[20px] bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-4 w-4 rounded-full" />
                  <Skeleton className="h-6 w-32" />
                </div>
                <Skeleton className="h-5 w-5" />
              </div>
              <div className="mb-4 flex items-end justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-8 w-32" />
                </div>
              </div>
              <Skeleton className="mb-3 h-2 w-full rounded-full" />
              <div className="mb-6 flex items-center justify-between">
                <Skeleton className="h-3 w-10" />
                <Skeleton className="h-3 w-24" />
              </div>
              <div className="flex gap-4">
                <Skeleton className="h-11 flex-1 rounded-[14px]" />
                <Skeleton className="h-11 flex-1 rounded-[14px]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-24 md:pb-6">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Pots</h1>
        <Button onClick={() => dispatch(openCreatePotModal())} className="px-5">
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
                  onClick={() => dispatch(openPotMenuModal(index))}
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

              <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-(--color-beige-bg)">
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
                  onClick={() => dispatch(openAddMoneyModal(index))}
                  className="flex-1 rounded-[14px] bg-(--color-beige-bg)py-3 text-sm font-bold text-gray-900 transition-colors hover:bg-gray-200"
                >
                  + Add Money
                </button>
                <button
                  type="button"
                  onClick={() => dispatch(openWithdrawMoneyModal(index))}
                  className="flex-1 rounded-[14px] bg-(--color-beige-bg) py-3 text-sm font-bold text-gray-900 transition-colors hover:bg-gray-200"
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
              <label className="text-sm font-semibold text-gray-900">
                Pot Name
              </label>
              <Input
                value={potForm.title}
                onChange={(event) => dispatch(setPotTitle(event.target.value))}
                placeholder="e.g. Vacation"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-900">
                Target Amount
              </label>
              <Input
                value={potForm.target}
                onChange={(event) => dispatch(setPotTarget(event.target.value))}
                inputMode="decimal"
                placeholder="0.00"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-900">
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
                          ? "border-(--color-accent-green) bg-[rgba(39,124,120,0.08)]"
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
            <div className="rounded-[18px] bg-(--color-beige-bg) p-4">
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
              <div className="rounded-[18px] bg-(--color-beige-bg) p-4">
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
                onChange={(event) => dispatch(setPotAmount(event.target.value))}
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
