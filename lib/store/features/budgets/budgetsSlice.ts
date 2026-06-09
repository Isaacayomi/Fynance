import {
  addBudget,
  deleteBudget,
  getBudgets,
  updateBudget,
} from "@/lib/firestore";
import { defaultForm, initialBudgets } from "@/lib/constant";
import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "@/lib/store/store";
import { Budget, BudgetsState } from "@/types";

const initialState: BudgetsState = {
  items: [...initialBudgets],
  modal: null,
  form: { ...defaultForm },
  amount: "",
};

export const fetchBudgets = createAsyncThunk<
  Budget[],
  string,
  { state: RootState }
>("budgets/fetchBudgets", async (userId) => getBudgets(userId));

export const persistBudgetChanges = createAsyncThunk<
  Budget[],
  string,
  { state: RootState }
>("budgets/persistBudgetChanges", async (userId, thunkApi) => {
  const state = thunkApi.getState().budgets;
  const maximum = Number(state.form.maximum);

  if (state.modal?.type === "edit") {
    const budget = state.items[state.modal.index];

    if (!budget?.id) {
      throw new Error("Unable to update budget without an id.");
    }

    await updateBudget(userId, budget.id, {
      name: state.form.name.trim(),
      maximum,
      color: state.form.color,
    });
  } else {
    await addBudget(userId, {
      name: state.form.name.trim(),
      value: 0,
      maximum,
      color: state.form.color,
    });
  }

  return getBudgets(userId);
});

export const adjustBudgetSpend = createAsyncThunk<
  Budget[],
  string,
  { state: RootState }
>("budgets/adjustBudgetSpend", async (userId, thunkApi) => {
  const state = thunkApi.getState().budgets;

  if (state.modal?.type !== "spend") {
    return getBudgets(userId);
  }

  const parsedAmount = Number(state.amount);

  if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
    throw new Error("Please enter a valid amount.");
  }

  const budget = state.items[state.modal.index];

  if (!budget?.id) {
    throw new Error("Unable to update budget without an id.");
  }

  await updateBudget(userId, budget.id, {
    value: budget.value + parsedAmount,
  });

  return getBudgets(userId);
});

export const removeBudgetFromFirestore = createAsyncThunk<
  Budget[],
  string,
  { state: RootState }
>("budgets/removeBudgetFromFirestore", async (userId, thunkApi) => {
  const state = thunkApi.getState().budgets;

  if (state.modal?.type !== "delete") {
    return getBudgets(userId);
  }

  const budget = state.items[state.modal.index];
  if (!budget?.id) {
    throw new Error("Unable to delete budget without an id.");
  }

  await deleteBudget(userId, budget.id);
  return getBudgets(userId);
});

export const budgetsSlice = createSlice({
  name: "budgets",
  initialState,
  reducers: {
    openCreateModal(state) {
      state.form = { ...defaultForm };
      state.modal = { type: "create" };
      state.amount = "";
    },
    openEditModal(state, action: PayloadAction<number>) {
      const budget = state.items[action.payload];
      if (!budget) {
        return;
      }

      state.form = {
        name: budget.name,
        maximum: String(budget.maximum),
        color: budget.color,
      };
      state.modal = { type: "edit", index: action.payload };
      state.amount = "";
    },
    openSpendModal(state, action: PayloadAction<number>) {
      const budget = state.items[action.payload];
      if (!budget) {
        return;
      }

      state.amount = "";
      state.modal = { type: "spend", index: action.payload };
    },
    closeModal(state) {
      state.modal = null;
      state.form = { ...defaultForm };
      state.amount = "";
    },
    setBudgetName(state, action: PayloadAction<string>) {
      state.form.name = action.payload;
    },
    setBudgetMaximum(state, action: PayloadAction<string>) {
      state.form.maximum = action.payload;
    },
    setBudgetColor(state, action: PayloadAction<string>) {
      state.form.color = action.payload;
    },
    setBudgetAmount(state, action: PayloadAction<string>) {
      state.amount = action.payload;
    },
    submitBudget(state) {
      const maximum = Number(state.form.maximum);

      if (!state.form.name.trim() || Number.isNaN(maximum) || maximum <= 0) {
        return;
      }

      if (state.modal?.type === "edit") {
        const budget = state.items[state.modal.index];
        if (!budget) {
          return;
        }

        budget.name = state.form.name.trim();
        budget.maximum = maximum;
        budget.color = state.form.color;
      } else {
        state.items.unshift({
          name: state.form.name.trim(),
          value: 0,
          maximum,
          color: state.form.color,
        });
      }

      state.modal = null;
      state.form = { ...defaultForm };
      state.amount = "";
    },
    openDeleteModal(state) {
      if (state.modal?.type === "edit" || state.modal?.type === "spend") {
        state.modal = { type: "delete", index: state.modal.index };
      }
    },
    deleteBudget(state) {
      if (state.modal?.type !== "delete") {
        return;
      }

      const deleteIndex = state.modal.index;
      state.items = state.items.filter((_, index) => index !== deleteIndex);
      state.modal = null;
      state.form = { ...defaultForm };
      state.amount = "";
    },
    resetBudgetsState() {
      return {
        items: [...initialBudgets],
        modal: null,
        form: { ...defaultForm },
        amount: "",
      };
    },
    setBudgets(state, action: PayloadAction<Budget[]>) {
      state.items = action.payload;
    },
  },
  extraReducers(builder) {
    builder.addCase(fetchBudgets.fulfilled, (state, action) => {
      state.items = action.payload;
    });
    builder.addCase(persistBudgetChanges.fulfilled, (state, action) => {
      state.items = action.payload;
      state.modal = null;
      state.form = { ...defaultForm };
      state.amount = "";
    });
    builder.addCase(adjustBudgetSpend.fulfilled, (state, action) => {
      state.items = action.payload;
      state.modal = null;
      state.form = { ...defaultForm };
      state.amount = "";
    });
    builder.addCase(removeBudgetFromFirestore.fulfilled, (state, action) => {
      state.items = action.payload;
      state.modal = null;
      state.form = { ...defaultForm };
      state.amount = "";
    });
  },
});

export const {
  closeModal: closeBudgetsModal,
  deleteBudget: deleteBudgetItem,
  openCreateModal: openCreateBudgetModal,
  openDeleteModal: openDeleteBudgetModal,
  openEditModal: openEditBudgetModal,
  openSpendModal,
  resetBudgetsState,
  setBudgetAmount,
  setBudgetColor,
  setBudgetMaximum,
  setBudgetName,
  setBudgets,
  submitBudget: submitBudgetItem,
} = budgetsSlice.actions;

export { defaultForm as defaultBudgetForm, initialBudgets };

export default budgetsSlice.reducer;
