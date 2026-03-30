"use client";

import Link from "next/link";
import { Cell, Pie, PieChart, Sector, Tooltip } from "recharts";

import { ChevronRight } from "@/components/icons";
import { PersonAvatar } from "@/components/ui/person-avatar";

type ChartDatum = {
  name: string;
  value: number;
  color: string;
};

type PieTooltipProps = {
  active?: boolean;
  payload?: Array<{
    payload: ChartDatum;
    value: number;
  }>;
};

type ActiveShapeProps = {
  cx?: number;
  cy?: number;
  innerRadius?: number;
  outerRadius?: number;
  startAngle?: number;
  endAngle?: number;
  fill?: string;
};

function PieTooltip({ active, payload }: PieTooltipProps) {
  const item = payload?.[0]?.payload;

  if (!active || !item) {
    return null;
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-lg">
      <p className="text-xs font-medium text-gray-500">{item.name}</p>
      <p className="text-sm font-bold text-gray-900">${item.value}</p>
    </div>
  );
}

function renderActiveShape(props: ActiveShapeProps) {
  return <Sector {...props} stroke="none" />;
}

type Transaction = {
  name: string;
  category: string;
  date: string;
  amount: string;
  isPositive: boolean;
};

const chartData: ReadonlyArray<ChartDatum> = [
  { name: "Entertainment", value: 50, color: "var(--color-accent-navy)" },
  { name: "Bills", value: 250, color: "var(--color-accent-cyan)" },
  { name: "Dining Out", value: 75, color: "var(--color-accent-yellow)" },
  { name: "Personal Care", value: 25, color: "var(--color-accent-purple)" },
];

const transactions: ReadonlyArray<Transaction> = [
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

export default function OverviewPage() {
  return (
    <div className="space-y-6">
      <h1 className="mb-8 text-3xl font-bold text-gray-900">Overview</h1>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-xl bg-[var(--color-primary-dark)] p-6 text-white shadow-sm">
          <p className="mb-2 text-sm font-medium opacity-80">Current Balance</p>
          <p className="text-3xl font-bold tracking-tight">$4,836.00</p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <p className="mb-2 text-sm font-medium text-gray-500">Income</p>
          <p className="text-3xl font-bold tracking-tight text-gray-900">
            $3,814.25
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <p className="mb-2 text-sm font-medium text-gray-500">Expenses</p>
          <p className="text-3xl font-bold tracking-tight text-gray-900">
            $1,700.50
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Pots</h2>
              <Link
                href="/pots"
                className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-900"
              >
                See Details <ChevronRight size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-4 rounded-lg bg-[var(--color-beige-bg)] p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white">
                  <span className="font-bold text-gray-900">$</span>
                </div>
                <div>
                  <p className="text-sm font-medium tracking-tight text-gray-500">
                    Total Saved
                  </p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">$850</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1 border-l-4 border-l-[var(--color-accent-green)] pl-3">
                  <span className="text-xs text-gray-500">Savings</span>
                  <span className="font-bold text-gray-900">$159</span>
                </div>
                <div className="flex flex-col gap-1 border-l-4 border-l-[var(--color-accent-cyan)] pl-3">
                  <span className="text-xs text-gray-500">Gift</span>
                  <span className="font-bold text-gray-900">$40</span>
                </div>
                <div className="flex flex-col gap-1 border-l-4 border-l-[var(--color-accent-navy)] pl-3">
                  <span className="text-xs text-gray-500">Concert</span>
                  <span className="font-bold text-gray-900">$110</span>
                </div>
                <div className="flex flex-col gap-1 border-l-4 border-l-[var(--color-accent-yellow)] pl-3">
                  <span className="text-xs text-gray-500">New Laptop</span>
                  <span className="font-bold text-gray-900">$10</span>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Transactions</h2>
              <Link
                href="/transactions"
                className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-900"
              >
                View All <ChevronRight size={16} />
              </Link>
            </div>

            <div className="space-y-4">
              {transactions.map((transaction) => (
                <div
                  key={`${transaction.name}-${transaction.date}`}
                  className="flex items-center justify-between border-b border-b-gray-100 py-2 last:border-b-0"
                >
                  <div className="flex items-center gap-3">
                    <PersonAvatar
                      name={transaction.name}
                      size={32}
                      className="h-8 w-8 flex-shrink-0"
                    />
                    <div>
                      <p className="font-bold text-sm text-gray-900">
                        {transaction.name}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p
                      className={`text-sm font-bold ${transaction.isPositive ? "text-[var(--color-accent-green)]" : "text-gray-900"}`}
                    >
                      {transaction.amount}
                    </p>
                    <p className="text-xs text-gray-500">{transaction.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Budgets</h2>
              <Link
                href="/budgets"
                className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-900"
              >
                See Details <ChevronRight size={16} />
              </Link>
            </div>

            <div className="flex items-center gap-6">
              <div className="relative flex h-64 w-1/2 items-center justify-center">
                <PieChart width={256} height={256}>
                  <Tooltip content={<PieTooltip />} cursor={false} />
                  <Pie
                    data={chartData}
                    innerRadius={80}
                    outerRadius={110}
                    paddingAngle={0}
                    dataKey="value"
                    stroke="transparent"
                    activeShape={renderActiveShape}
                  >
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>

                <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-center">
                  <p className="text-3xl font-bold text-gray-900">$338</p>
                  <p className="text-xs text-gray-500">of $975 limit</p>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                {chartData.map((item) => (
                  <div
                    key={item.name}
                    className="flex flex-col gap-1 border-l-4 pl-3"
                    style={{ borderLeftColor: item.color }}
                  >
                    <span className="text-xs text-gray-500">{item.name}</span>
                    <span className="font-bold text-gray-900">${item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                Recurring Bills
              </h2>
              <Link
                href="/recurring-bills"
                className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-900"
              >
                See Details <ChevronRight size={16} />
              </Link>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between rounded-lg border-l-4 border-l-[var(--color-accent-green)] bg-[var(--color-beige-bg)] p-4">
                <span className="text-sm font-medium text-gray-600">
                  Paid Bills
                </span>
                <span className="text-sm font-bold text-gray-900">$190.00</span>
              </div>
              <div className="flex justify-between rounded-lg border-l-4 border-l-[var(--color-accent-yellow)] bg-[var(--color-beige-bg)] p-4">
                <span className="text-sm font-medium text-gray-600">
                  Total Upcoming
                </span>
                <span className="text-sm font-bold text-gray-900">$194.98</span>
              </div>
              <div className="flex justify-between rounded-lg border-l-4 border-l-[var(--color-accent-cyan)] bg-[var(--color-beige-bg)] p-4">
                <span className="text-sm font-medium text-gray-600">
                  Due Soon
                </span>
                <span className="text-sm font-bold text-gray-900">$59.98</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
