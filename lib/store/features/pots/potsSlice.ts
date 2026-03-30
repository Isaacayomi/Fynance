import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type Pot = {
  title: string;
  saved: number;
  target: number;
  color: string;
};

export type PotModalState =
  | { type: "create" }
  | { type: "edit"; index: number }
  | { type: "add"; index: number }
  | { type: "withdraw"; index: number }
  | { type: "menu"; index: number }
  | { type: "delete"; index: number }
  | null;

export type PotForm = {
  title: string;
  target: string;
  color: string;
};

export const potColorOptions = [
  { name: "Green", value: "var(--color-accent-green)" },
  { name: "Cyan", value: "var(--color-accent-cyan)" },
  { name: "Yellow", value: "var(--color-accent-yellow)" },
  { name: "Navy", value: "var(--color-accent-navy)" },
  { name: "Purple", value: "var(--color-accent-purple)" },
  { name: "Red", value: "var(--color-accent-red)" },
] as const;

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

const defaultForm: PotForm = {
  title: "",
  target: "",
  color: "var(--color-accent-green)",
};

type PotsState = {
  items: Pot[];
  modal: PotModalState;
  form: PotForm;
  amount: string;
};

const initialState: PotsState = {
  items: initialPots,
  modal: null,
  form: defaultForm,
  amount: "",
};

export const potsSlice = createSlice({
  name: "pots",
  initialState,
  reducers: {
    openCreateModal(state) {
      state.form = defaultForm;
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
      state.form = defaultForm;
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
      state.form = defaultForm;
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
      state.form = defaultForm;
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
      state.form = defaultForm;
      state.amount = "";
    },
    resetPotsState() {
      return initialState;
    },
    setPots(state, action: PayloadAction<Pot[]>) {
      state.items = action.payload;
    },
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

export { defaultForm as defaultPotForm, initialPots };

export default potsSlice.reducer;
