"use client";

import Link from "next/link";
import { Pie, PieChart, Tooltip } from "recharts";

import { ChevronRight } from "@/components/icons";
import { PieShape } from "@/components/charts/pie-shape";
import { PieTooltip } from "@/components/charts/pie-tooltip";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { useAppSelector } from "@/lib/store/hooks";
import { formatCompactCurrency, formatCurrency } from "@/lib/utils";

export default function OverviewPage() {
  const budgets = useAppSelector((state) => state.budgets.items);
  const bills = useAppSelector((state) => state.bills.items);
  const pots = useAppSelector((state) => state.pots.items);
  const finance = useAppSelector((state) => state.finance);

  const budgetChartData = budgets.map((entry) => ({
    ...entry,
    fill: entry.color,
  }));

  const totalSpent = budgetChartData.reduce((acc, curr) => acc + curr.value, 0);
  const totalLimit = budgetChartData.reduce(
    (acc, curr) => acc + curr.maximum,
    0,
  );
  const hasBudgetChartData = budgetChartData.length > 0 && totalSpent > 0;
  const totalSaved = pots.reduce((acc, curr) => acc + curr.saved, 0);

  const totalIncome = finance.transactions
    .filter((transaction) => transaction.isPositive)
    .reduce((acc, transaction) => acc + transaction.amount, 0);
  const totalExpenses = finance.transactions
    .filter((transaction) => !transaction.isPositive)
    .reduce((acc, transaction) => acc + transaction.amount, 0);
  const currentBalance = finance.openingBalance + totalIncome - totalExpenses;

  const recentTransactions = finance.transactions.slice(0, 5);

  const paidBills = bills
    .filter((bill) => bill.status === "paid")
    .reduce((acc, bill) => acc + bill.amount, 0);
  const upcomingBills = bills
    .filter((bill) => bill.status === "upcoming")
    .reduce((acc, bill) => acc + bill.amount, 0);
  const dueBills = bills
    .filter((bill) => bill.status === "due")
    .reduce((acc, bill) => acc + bill.amount, 0);

  return (
    <div className="space-y-6">
      <h1 className="mb-8 text-3xl font-bold text-(--color-text-primary)">Overview</h1>

      <div className="grid grid-cols-1 gap-6 md:flex md:gap-6 md:overflow-x-auto lg:grid lg:grid-cols-3 lg:overflow-visible">
        <div className="rounded-xl bg-(--color-primary-dark) p-6 text-white shadow-sm md:min-w-[220px] md:shrink-0 lg:min-w-0 lg:shrink">
          <p className="mb-2 text-sm font-medium opacity-80">Current Balance</p>
          <p className="text-3xl font-bold tracking-tight">
            {formatCurrency(currentBalance)}
          </p>
        </div>

        <div className="rounded-xl bg-(--color-surface) p-6 shadow-sm md:min-w-[220px] md:shrink-0 lg:min-w-0 lg:shrink">
          <p className="mb-2 text-sm font-medium text-(--color-text-muted)">Income</p>
          <p className="text-3xl font-bold tracking-tight text-(--color-text-primary)">
            {formatCurrency(totalIncome)}
          </p>
        </div>

        <div className="rounded-xl bg-(--color-surface) p-6 shadow-sm md:min-w-[220px] md:shrink-0 lg:min-w-0 lg:shrink">
          <p className="mb-2 text-sm font-medium text-(--color-text-muted)">Expenses</p>
          <p className="text-3xl font-bold tracking-tight text-(--color-text-primary)">
            {formatCurrency(totalExpenses)}
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <section className="rounded-xl bg-(--color-surface) p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-(--color-text-primary)">Pots</h2>
              <Link
                href="/pots"
                className="flex items-center gap-1 text-sm font-medium text-(--color-text-muted) hover:text-(--color-text-primary)"
              >
                See Details <ChevronRight size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-4 rounded-lg bg-(--color-surface-muted) p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-(--color-surface)">
                  <span className="font-bold text-(--color-text-primary)">$</span>
                </div>
                <div>
                  <p className="text-sm font-medium tracking-tight text-(--color-text-muted)">
                    Total Saved
                  </p>
                  <p className="mt-1 text-2xl font-bold text-(--color-text-primary)">
                    {formatCurrency(totalSaved)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {pots.slice(0, 4).map((pot, index) => (
                  <div
                    key={index}
                    className="flex flex-col gap-1 border-l-4 pl-3"
                    style={{ borderLeftColor: pot.color }}
                  >
                    <span className="text-xs text-(--color-text-muted)">{pot.title}</span>
                    <span className="font-bold text-(--color-text-primary)">
                      {formatCurrency(pot.saved)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-xl bg-(--color-surface) p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-(--color-text-primary)">Transactions</h2>
              <Link
                href="/transactions"
                className="flex items-center gap-1 text-sm font-medium text-(--color-text-muted) hover:text-(--color-text-primary)"
              >
                View All <ChevronRight size={16} />
              </Link>
            </div>

            <div className="space-y-4">
              {recentTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between border-b border-b-(--color-border-light) py-2 last:border-b-0"
                >
                  <div className="flex items-center gap-3">
                    <PersonAvatar
                      name={transaction.name}
                      size={32}
                      className="h-8 w-8 shrink-0"
                    />
                    <div>
                      <p className="text-sm font-bold text-(--color-text-primary)">
                        {transaction.name}
                      </p>
                      <p className="text-xs text-(--color-text-muted)">
                        {transaction.category}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p
                      className={`text-sm font-bold ${transaction.isPositive ? "text-(--color-accent-green)" : "text-(--color-text-primary)"}`}
                    >
                      {formatCurrency(
                        transaction.isPositive
                          ? transaction.amount
                          : -transaction.amount,
                      )}
                    </p>
                    <p className="text-xs text-(--color-text-muted)">{transaction.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-xl bg-(--color-surface) p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-(--color-text-primary)">Budgets</h2>
              <Link
                href="/budgets"
                className="flex items-center gap-1 text-sm font-medium text-(--color-text-muted) hover:text-(--color-text-primary)"
              >
                See Details <ChevronRight size={16} />
              </Link>
            </div>

            <div className="flex items-center gap-6">
              <div className="relative flex h-64 w-1/2 items-center justify-center">
                {hasBudgetChartData ? (
                  <PieChart width={256} height={256}>
                      <Tooltip content={<PieTooltip />} cursor={false} />
                      <Pie
                        data={budgetChartData}
                        nameKey="name"
                        innerRadius={80}
                        outerRadius={110}
                        paddingAngle={0}
                        dataKey="value"
                        shape={PieShape}
                      />
                    </PieChart>
                ) : (
                  <div className="flex h-[256px] w-[256px] items-center justify-center rounded-full border-8 border-dashed border-(--color-border) bg-(--color-surface)/50 text-center">
                    <div className="flex flex-col items-center gap-2 px-6">
                      <p className="text-3xl font-bold tracking-tight text-(--color-text-primary)">
                        {formatCompactCurrency(totalSpent)}
                      </p>
                      <div>
                        <p className="text-sm font-semibold text-(--color-text-primary)">
                          No budget yet
                        </p>
                        <p className="mt-1 text-xs text-(--color-text-muted)">
                          Add a budget to see the chart here.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {hasBudgetChartData ? (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 text-center">
                    <div className="max-w-[11rem] rounded-full bg-(--color-surface)/80 px-4 py-3 shadow-sm backdrop-blur-sm">
                      <p className="text-2xl font-bold leading-none text-(--color-text-primary) sm:text-3xl">
                        {formatCompactCurrency(totalSpent)}
                      </p>
                      <p className="mt-1 text-[11px] leading-tight text-(--color-text-muted) sm:text-xs">
                        of {formatCompactCurrency(totalLimit)} limit
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-col gap-4">
                {budgetChartData.map((item) => (
                  <div
                    key={item.name}
                    className="flex flex-col gap-1 border-l-4 pl-3"
                    style={{ borderLeftColor: item.color }}
                  >
                    <span className="text-xs text-(--color-text-muted)">{item.name}</span>
                    <span className="font-bold text-(--color-text-primary)">
                      {formatCurrency(item.value)}
                    </span>
                  </div>
                ))}
                {budgetChartData.length === 0 ? (
                  <div className="rounded-2xl bg-(--color-surface-muted) p-4">
                    <p className="text-sm leading-6 text-(--color-text-secondary)">
                      Your budget summary will appear here once you add a
                      budget.
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          </section>

          <section className="rounded-xl bg-(--color-surface) p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-(--color-text-primary)">
                Recurring Bills
              </h2>
              <Link
                href="/recurring-bills"
                className="flex items-center gap-1 text-sm font-medium text-(--color-text-muted) hover:text-(--color-text-primary)"
              >
                See Details <ChevronRight size={16} />
              </Link>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between rounded-lg border-l-4 border-l-(--color-accent-green) bg-(--color-surface-muted) p-4">
                <span className="text-sm font-medium text-(--color-text-secondary)">
                  Paid Bills
                </span>
                <span className="text-sm font-bold text-(--color-text-primary)">
                  {formatCurrency(paidBills)}
                </span>
              </div>
              <div className="flex justify-between rounded-lg border-l-4 border-l-(--color-accent-yellow) bg-(--color-surface-muted) p-4">
                <span className="text-sm font-medium text-(--color-text-secondary)">
                  Total Upcoming
                </span>
                <span className="text-sm font-bold text-(--color-text-primary)">
                  {formatCurrency(upcomingBills)}
                </span>
              </div>
              <div className="flex justify-between rounded-lg border-l-4 border-l-(--color-accent-cyan) bg-(--color-surface-muted) p-4">
                <span className="text-sm font-medium text-(--color-text-secondary)">
                  Due
                </span>
                <span className="text-sm font-bold text-(--color-text-primary)">
                  {formatCurrency(dueBills)}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
