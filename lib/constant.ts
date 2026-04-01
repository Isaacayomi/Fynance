import {
  BudgetsNavIcon,
  HomeNavIcon,
  PotsNavIcon,
  RecurringBillsNavIcon,
  TransactionsNavIcon,
} from "@/components/navigation/nav-icons";
import {
  Bill,
  Budget,
  BudgetForm,
  ChartDatum,
  NavItem,
  Pot,
  PotForm,
  Transaction,
} from "@/types";

export const chartData: ReadonlyArray<ChartDatum> = [
  { name: "Entertainment", value: 50, color: "var(--color-accent-navy)" },
  { name: "Bills", value: 250, color: "var(--color-accent-cyan)" },
  { name: "Dining Out", value: 75, color: "var(--color-accent-yellow)" },
  { name: "Personal Care", value: 25, color: "var(--color-accent-purple)" },
];

export const transactions: ReadonlyArray<Transaction> = [
  {
    name: "Emma Richardson",
    category: "General",
    date: "19 Aug 2024",
    amount: "+ $75.50",
    isPositive: true,
  },
  {
    name: "Savory Bites Bistro",
    category: "Dining Out",
    date: "19 Aug 2024",
    amount: "- $55.50",
    isPositive: false,
  },
  {
    name: "Daniel Carter",
    category: "General",
    date: "18 Aug 2024",
    amount: "- $42.30",
    isPositive: false,
  },
  {
    name: "Sun Park",
    category: "General",
    date: "17 Aug 2024",
    amount: "+ $120.00",
    isPositive: true,
  },
  {
    name: "Urban Services Hub",
    category: "General",
    date: "17 Aug 2024",
    amount: "- $65.00",
    isPositive: false,
  },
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
] satisfies ReadonlyArray<NavItem>;

export const bills: ReadonlyArray<Bill> = [
  {
    id: 1,
    name: "Spark Electric Solutions",
    date: "Monthly - 2nd",
    amount: 59.98,
    status: "paid",
  },
  {
    id: 2,
    name: "Alpha Analytics",
    date: "Monthly - 5th",
    amount: 39.99,
    status: "paid",
  },
  {
    id: 3,
    name: "Nimbus Data Storage",
    date: "Monthly - 7th",
    amount: 9.99,
    status: "due-soon",
  },
  {
    id: 4,
    name: "Elevate Education",
    date: "Monthly - 14th",
    amount: 49.99,
    status: "upcoming",
  },
  {
    id: 5,
    name: "Nova Streaming",
    date: "Monthly - 16th",
    amount: 14.99,
    status: "upcoming",
  },
  {
    id: 6,
    name: "Aqua Tech",
    date: "Monthly - 21st",
    amount: 24.99,
    status: "upcoming",
  },
  {
    id: 7,
    name: "Health Plus",
    date: "Yearly - 23rd",
    amount: 15,
    status: "upcoming",
  },
  {
    id: 8,
    name: "Smart Home Solutions",
    date: "Monthly - 28th",
    amount: 30.02,
    status: "upcoming",
  },
];

export const budgetColorOptions = [
  { name: "Green", value: "var(--color-accent-green)" },
  { name: "Cyan", value: "var(--color-accent-cyan)" },
  { name: "Yellow", value: "var(--color-accent-yellow)" },
  { name: "Navy", value: "var(--color-accent-navy)" },
  { name: "Purple", value: "var(--color-accent-purple)" },
  { name: "Red", value: "var(--color-accent-red)" },
] as const;

export const potColorOptions = budgetColorOptions;

export const initialBudgets: Budget[] = [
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

export const defaultForm: BudgetForm = {
  name: "",
  maximum: "",
  color: "var(--color-accent-green)",
};

export const initialPots: Pot[] = [
  {
    title: "Savings",
    saved: 159,
    target: 200,
    color: "var(--color-accent-green)",
  },
  {
    title: "Gift",
    saved: 40,
    target: 60,
    color: "var(--color-accent-cyan)",
  },
  {
    title: "Concert",
    saved: 110,
    target: 300,
    color: "var(--color-accent-navy)",
  },
  {
    title: "New Laptop",
    saved: 10,
    target: 1000,
    color: "var(--color-accent-yellow)",
  },
];

export const defaultPotForm: PotForm = {
  title: "",
  target: "",
  color: "var(--color-accent-green)",
};
