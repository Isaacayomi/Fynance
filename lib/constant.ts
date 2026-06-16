import {
  BudgetsNavIcon,
  HomeNavIcon,
  InsightsNavIcon,
  PotsNavIcon,
  RecurringBillsNavIcon,
  TransactionsNavIcon,
} from "@/components/navigation/nav-icons";
import type { BudgetForm, ChartDatum, NavItem, PotForm } from "@/types";

export const chartData: ReadonlyArray<ChartDatum> = [
  { name: "Entertainment", value: 50, color: "var(--color-accent-navy)" },
  { name: "Bills", value: 250, color: "var(--color-accent-cyan)" },
  { name: "Dining Out", value: 75, color: "var(--color-accent-yellow)" },
  { name: "Personal Care", value: 25, color: "var(--color-accent-purple)" },
];

export const navItems = [
  { name: "Overview", href: "/", Icon: HomeNavIcon },
  { name: "Transactions", href: "/transactions", Icon: TransactionsNavIcon },
  { name: "Budgets", href: "/budgets", Icon: BudgetsNavIcon },
  { name: "Pots", href: "/pots", Icon: PotsNavIcon },
  {
    name: "Recurring Bills",
    href: "/recurring-bills",
    Icon: RecurringBillsNavIcon,
  },
  { name: "Insights", href: "/insights", Icon: InsightsNavIcon },
] satisfies ReadonlyArray<NavItem>;

export const budgetColorOptions = [
  { name: "Green", value: "var(--color-accent-green)" },
  { name: "Cyan", value: "var(--color-accent-cyan)" },
  { name: "Yellow", value: "var(--color-accent-yellow)" },
  { name: "Navy", value: "var(--color-accent-navy)" },
  { name: "Purple", value: "var(--color-accent-purple)" },
  { name: "Red", value: "var(--color-accent-red)" },
] as const;

export const defaultForm: BudgetForm = {
  name: "",
  maximum: "",
  color: "var(--color-accent-green)",
};

export const potColorOptions = [
  { name: "Green", value: "var(--color-accent-green)" },
  { name: "Cyan", value: "var(--color-accent-cyan)" },
  { name: "Yellow", value: "var(--color-accent-yellow)" },
  { name: "Navy", value: "var(--color-accent-navy)" },
  { name: "Purple", value: "var(--color-accent-purple)" },
  { name: "Red", value: "var(--color-accent-red)" },
] as const;

export const defaultPotForm: PotForm = {
  title: "",
  target: "",
  color: "var(--color-accent-green)",
};
