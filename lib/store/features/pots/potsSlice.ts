import {
  addPot,
  addTransaction,
  deletePot,
  getPots,
  getTransactions,
  updatePot,
} from "@/lib/firestore";
import { defaultPotForm, initialPots } from "@/lib/constant";
import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { setLedgerState } from "@/lib/store/features/finance/financeSlice";
import type { RootState } from "@/lib/store/store";
import { Pot, PotsState } from "@/types";

const initialState: PotsState = {
  items: [...initialPots],
  modal: null,
  form: { ...defaultPotForm },
  amount: "",
};

export const fetchPots = createAsyncThunk<Pot[], string, { state: RootState }>(
  "pots/fetchPots",
  async (userId) => getPots(userId),
);

export const persistPotChanges = createAsyncThunk<
  void,
  string,
  { state: RootState }
>("pots/persistPotChanges", async (userId, thunkApi) => {
  const state = thunkApi.getState().pots;
  const target = Number(state.form.target);

  if (state.modal?.type === "edit") {
    const pot = state.items[state.modal.index];

    if (!pot?.id) {
      throw new Error("Unable to update pot without an id.");
    }

    await updatePot(userId, pot.id, {
      title: state.form.title.trim(),
      target,
      color: state.form.color,
    });
  } else {
    await addPot(userId, {
      title: state.form.title.trim(),
      saved: 0,
      target,
      color: state.form.color,
    });
  }

  thunkApi.dispatch(setPots(await getPots(userId)));
});

export const removePotFromFirestore = createAsyncThunk<
  void,
  string,
  { state: RootState }
>("pots/removePotFromFirestore", async (userId, thunkApi) => {
  const state = thunkApi.getState().pots;

  if (state.modal?.type !== "delete") {
    thunkApi.dispatch(setPots(await getPots(userId)));
    return;
  }

  const pot = state.items[state.modal.index];
  if (!pot?.id) {
    throw new Error("Unable to delete pot without an id.");
  }

  await deletePot(userId, pot.id);
  thunkApi.dispatch(setPots(await getPots(userId)));
});

export const adjustPotFunds = createAsyncThunk<
  void,
  { userId: string; direction: "add" | "withdraw" },
  { state: RootState }
>("pots/adjustPotFunds", async ({ userId, direction }, thunkApi) => {
  const state = thunkApi.getState();
  const modal = state.pots.modal;
  const amount = Number(state.pots.amount);

  if (
    (modal?.type !== "add" && modal?.type !== "withdraw") ||
    Number.isNaN(amount) ||
    amount <= 0
  ) {
    throw new Error("Please enter a valid amount.");
  }

  const pot = state.pots.items[modal.index];
  if (!pot?.id) {
    throw new Error("Unable to update pot without an id.");
  }

  const nextSaved =
    direction === "add" ? pot.saved + amount : Math.max(pot.saved - amount, 0);

  await updatePot(userId, pot.id, {
    saved: nextSaved,
  });

  await addTransaction(userId, {
    name: pot.title,
    category: direction === "add" ? "Pot savings" : "Pot withdrawal",
    date: new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    amount,
    isPositive: direction === "withdraw",
  });

  const [pots, transactions] = await Promise.all([
    getPots(userId),
    getTransactions(userId),
  ]);

  thunkApi.dispatch(setPots(pots));
  thunkApi.dispatch(
    setLedgerState({
      openingBalance: state.finance.openingBalance,
      transactions,
    }),
  );
});

export const potsSlice = createSlice({
  name: "pots",
  initialState,
  reducers: {
    openCreateModal(state) {
      state.form = { ...defaultPotForm };
      state.modal = { type: "create" };
      state.amount = "";
    },
    openEditModal(state, action: PayloadAction<number>) {
      const pot = state.items[action.payload];
      if (!pot) {
        return;
      }

      state.form = {
        title: pot.title,
        target: String(pot.target),
        color: pot.color,
      };
      state.modal = { type: "edit", index: action.payload };
      state.amount = "";
    },
    openAddMoneyModal(state, action: PayloadAction<number>) {
      state.amount = "";
      state.modal = { type: "add", index: action.payload };
    },
    openWithdrawMoneyModal(state, action: PayloadAction<number>) {
      state.amount = "";
      state.modal = { type: "withdraw", index: action.payload };
    },
    openMenuModal(state, action: PayloadAction<number>) {
      state.modal = { type: "menu", index: action.payload };
    },
    closeModal(state) {
      state.modal = null;
      state.form = { ...defaultPotForm };
      state.amount = "";
    },
    setPotTitle(state, action: PayloadAction<string>) {
      state.form.title = action.payload;
    },
    setPotTarget(state, action: PayloadAction<string>) {
      state.form.target = action.payload;
    },
    setPotColor(state, action: PayloadAction<string>) {
      state.form.color = action.payload;
    },
    setPotAmount(state, action: PayloadAction<string>) {
      state.amount = action.payload;
    },
    submitPot(state) {
      const target = Number(state.form.target);

      if (!state.form.title.trim() || Number.isNaN(target) || target <= 0) {
        return;
      }

      if (state.modal?.type === "edit") {
        const pot = state.items[state.modal.index];
        if (!pot) {
          return;
        }

        pot.title = state.form.title.trim();
        pot.target = target;
        pot.color = state.form.color;
      } else {
        state.items.unshift({
          title: state.form.title.trim(),
          saved: 0,
          target,
          color: state.form.color,
        });
      }

      state.modal = null;
      state.form = { ...defaultPotForm };
      state.amount = "";
    },
    submitMoney(state) {
      const parsedAmount = Number(state.amount);
      const activeIndex =
        state.modal?.type === "add" || state.modal?.type === "withdraw"
          ? state.modal.index
          : null;

      if (
        Number.isNaN(parsedAmount) ||
        parsedAmount <= 0 ||
        activeIndex === null ||
        !state.modal
      ) {
        return;
      }

      const pot = state.items[activeIndex];
      if (!pot) {
        return;
      }

      pot.saved =
        state.modal.type === "add"
          ? pot.saved + parsedAmount
          : Math.max(pot.saved - parsedAmount, 0);

      state.modal = null;
      state.form = defaultPotForm;
      state.amount = "";
    },
    openDeleteModal(state) {
      if (state.modal?.type === "menu") {
        state.modal = { type: "delete", index: state.modal.index };
      }
    },
    deletePot(state) {
      if (state.modal?.type !== "delete") {
        return;
      }

      const deleteIndex = state.modal.index;
      state.items = state.items.filter((_, index) => index !== deleteIndex);
      state.modal = null;
      state.form = { ...defaultPotForm };
      state.amount = "";
    },
    resetPotsState() {
      return {
        items: [...initialPots],
        modal: null,
        form: { ...defaultPotForm },
        amount: "",
      };
    },
    setPots(state, action: PayloadAction<Pot[]>) {
      state.items = action.payload;
    },
  },
  extraReducers(builder) {
    builder.addCase(fetchPots.fulfilled, (state, action) => {
      state.items = action.payload;
    });
    builder.addCase(persistPotChanges.fulfilled, (state) => {
      state.modal = null;
      state.form = { ...defaultPotForm };
      state.amount = "";
    });
    builder.addCase(removePotFromFirestore.fulfilled, (state) => {
      state.modal = null;
      state.form = { ...defaultPotForm };
      state.amount = "";
    });
    builder.addCase(adjustPotFunds.fulfilled, (state) => {
      state.modal = null;
      state.form = { ...defaultPotForm };
      state.amount = "";
    });
  },
});

export const {
  closeModal: closePotsModal,
  deletePot: deletePotItem,
  openAddMoneyModal,
  openCreateModal: openCreatePotModal,
  openDeleteModal: openDeletePotModal,
  openEditModal: openEditPotModal,
  openMenuModal: openPotMenuModal,
  openWithdrawMoneyModal,
  resetPotsState,
  setPotAmount,
  setPotColor,
  setPotTarget,
  setPotTitle,
  setPots,
  submitMoney: submitPotMoney,
  submitPot: submitPotItem,
} = potsSlice.actions;

export { defaultPotForm, initialPots };

export default potsSlice.reducer;
