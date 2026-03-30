import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type Budget = {
  name: string;
  value: number;
  maximum: number;
  color: string;
};

export type BudgetModalState =
  | { type: "create" }
  | { type: "edit"; index: number }
  | { type: "delete"; index: number }
  | null;

export type BudgetForm = {
  name: string;
  maximum: string;
  color: string;
};

export const budgetColorOptions = [
  { name: "Green", value: "var(--color-accent-green)" },
  { name: "Cyan", value: "var(--color-accent-cyan)" },
  { name: "Yellow", value: "var(--color-accent-yellow)" },
  { name: "Navy", value: "var(--color-accent-navy)" },
  { name: "Purple", value: "var(--color-accent-purple)" },
  { name: "Red", value: "var(--color-accent-red)" },
] as const;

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

type BudgetsState = {
  items: Budget[];
  modal: BudgetModalState;
  form: BudgetForm;
};

const initialState: BudgetsState = {
  items: initialBudgets,
  modal: null,
  form: defaultForm,
};

export const budgetsSlice = createSlice({
  name: "budgets",
  initialState,
  reducers: {
    openCreateModal(state) {
      state.form = defaultForm;
      state.modal = { type: "create" };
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
    },
    closeModal(state) {
      state.modal = null;
      state.form = defaultForm;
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
      state.form = defaultForm;
    },
    openDeleteModal(state) {
      if (state.modal?.type === "edit") {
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
      state.form = defaultForm;
    },
    resetBudgetsState() {
      return initialState;
    },
    setBudgets(state, action: PayloadAction<Budget[]>) {
      state.items = action.payload;
    },
  },
});

export const {
  closeModal: closeBudgetsModal,
  deleteBudget: deleteBudgetItem,
  openCreateModal: openCreateBudgetModal,
  openDeleteModal: openDeleteBudgetModal,
  openEditModal: openEditBudgetModal,
  resetBudgetsState,
  setBudgetColor,
  setBudgetMaximum,
  setBudgetName,
  setBudgets,
  submitBudget: submitBudgetItem,
} = budgetsSlice.actions;

export { defaultForm as defaultBudgetForm, initialBudgets };

export default budgetsSlice.reducer;
