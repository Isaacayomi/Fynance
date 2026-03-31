import { ComponentType, ReactNode } from "react";

export type ChartDatum = {
  name: string;
  value: number;
  color: string;
};

export type PieTooltipProps = {
  active?: boolean;
  payload?: Array<{
    payload: ChartDatum;
    value: number;
  }>;
};

export type ActiveShapeProps = {
  cx?: number;
  cy?: number;
  innerRadius?: number;
  outerRadius?: number;
  startAngle?: number;
  endAngle?: number;
  fill?: string;
};

export type Transaction = {
  id?: number;
  name: string;
  category: string;
  date: string;
  amount: string;
  isPositive: boolean;
};

export type NavItem = {
  name: string;
  href: string;
  Icon: ComponentType<{ className?: string }>;
};

export type Bill = {
  id: number;
  name: string;
  date: string;
  amount: number;
  status: "paid" | "due-soon" | "upcoming";
};

export type IconProps = React.SVGProps<SVGSVGElement>;

export type ModalProps = {
  open: boolean;
  title: string;
  description?: string;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  panelClassName?: string;
};

export type PersonAvatarProps = {
  name: string;
  size?: number;
  className?: string;
  priority?: boolean;
};

export type AuthUser = {
  name: string;
  email: string;
};

export type Budget = {
  name: string;
  value: number;
  maximum: number;
  color: string;
};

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

export type PotsState = {
  items: Pot[];
  modal: PotModalState;
  form: PotForm;
  amount: string;
};

export type UiState = {
  sidebarMinimized: boolean;
  loginShowPassword: boolean;
  signupShowPassword: boolean;
  transactionsSearchTerm: string;
  recurringBillsSearchTerm: string;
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

export type BudgetsState = {
  items: Budget[];
  modal: BudgetModalState;
  form: BudgetForm;
};
