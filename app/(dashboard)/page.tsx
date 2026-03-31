"use client";

import { Pie, PieChart, Tooltip } from "recharts";

import { ChevronRight } from "@/components/icons";
import { PieShape } from "@/components/charts/pie-shape";
import { PieTooltip } from "@/components/charts/pie-tooltip";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { chartData, transactions } from "@/lib/constant";
import { useLoading } from "@/lib/hooks/use-loading";
import Link from "next/link";

export default function OverviewPage() {
  const isLoading = useLoading();

  const pieData = chartData.map((entry) => ({
    ...entry,
    fill: entry.color,
  }));

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">Overview</h1>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-[120px] rounded-xl" />
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <section className="rounded-xl bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-4 w-20" />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Skeleton className="h-[88px]" />
                <div className="grid grid-cols-2 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <Skeleton key={i} className="h-10" />
                  ))}
                </div>
              </div>
            </section>

            <section className="rounded-xl bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-16" />
              </div>
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between py-2"
                  >
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-3 w-12" />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <section className="rounded-xl bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-4 w-20" />
              </div>
              <div className="flex items-center gap-6">
                <Skeleton className="h-64 w-64 rounded-full" />
                <div className="flex flex-col gap-4">
                  {[...Array(4)].map((_, i) => (
                    <Skeleton key={i} className="h-10 w-24" />
                  ))}
                </div>
              </div>
            </section>

            <section className="rounded-xl bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <Skeleton className="h-6 w-36" />
                <Skeleton className="h-4 w-20" />
              </div>
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-[56px] rounded-lg" />
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="mb-8 text-3xl font-bold text-gray-900">Overview</h1>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-xl bg-(--color-primary-dark) p-6 text-white shadow-sm">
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
              <div className="flex items-center gap-4 rounded-lg bg-(--color-beige-bg) p-4">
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
                <div className="flex flex-col gap-1 border-l-4 border-l-(--color-accent-green) pl-3">
                  <span className="text-xs text-gray-500">Savings</span>
                  <span className="font-bold text-gray-900">$159</span>
                </div>
                <div className="flex flex-col gap-1 border-l-4 border-l-(--color-accent-cyan) pl-3">
                  <span className="text-xs text-gray-500">Gift</span>
                  <span className="font-bold text-gray-900">$40</span>
                </div>
                <div className="flex flex-col gap-1 border-l-4 border-l-(--color-accent-navy) pl-3">
                  <span className="text-xs text-gray-500">Concert</span>
                  <span className="font-bold text-gray-900">$110</span>
                </div>
                <div className="flex flex-col gap-1 border-l-4 border-l-(--color-accent-yellow) pl-3">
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
                      className="h-8 w-8 shrink-0"
                    />
                    <div>
                      <p className="font-bold text-sm text-gray-900">
                        {transaction.name}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p
                      className={`text-sm font-bold ${transaction.isPositive ? "text-(--color-accent-green)" : "text-gray-900"}`}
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
                    data={pieData}
                    nameKey="name"
                    innerRadius={80}
                    outerRadius={110}
                    paddingAngle={0}
                    dataKey="value"
                    shape={PieShape}
                  ></Pie>
                </PieChart>

                <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-center flex-col gap-0.5">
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
                    <span className="font-bold text-gray-900">
                      ${item.value}
                    </span>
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
              <div className="flex justify-between rounded-lg border-l-4 border-l-(--color-accent-green) bg-(--color-beige-bg) p-4">
                <span className="text-sm font-medium text-gray-600">
                  Paid Bills
                </span>
                <span className="text-sm font-bold text-gray-900">$190.00</span>
              </div>
              <div className="flex justify-between rounded-lg border-l-4 border-l-(--color-accent-yellow) bg-(--color-beige-bg) p-4">
                <span className="text-sm font-medium text-gray-600">
                  Total Upcoming
                </span>
                <span className="text-sm font-bold text-gray-900">$194.98</span>
              </div>
              <div className="flex justify-between rounded-lg border-l-4 border-l-(--color-accent-cyan) bg-(--color-beige-bg) p-4">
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
