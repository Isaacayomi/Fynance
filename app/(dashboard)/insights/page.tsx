"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/lib/store/hooks";
import { cn, formatCurrency } from "@/lib/utils";

type AnomalyFinding = {
  title: string;
  reason: string;
  severity: string;
};

type BudgetRecommendation = {
  budget: string;
  reason: string;
  suggestedMaximum: number;
  confidence: string;
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function parseLedgerDate(value: string) {
  const [day, month, year] = value.split(" ");
  const monthIndex = MONTHS.indexOf(month as (typeof MONTHS)[number]);

  if (monthIndex < 0) {
    return null;
  }

  return new Date(Number(year), monthIndex, Number(day));
}

function isSameMonth(date: Date | null, target: Date) {
  if (!date) {
    return false;
  }

  return (
    date.getFullYear() === target.getFullYear() &&
    date.getMonth() === target.getMonth()
  );
}

async function postGroqAgent<T>(
  action: string,
  payload: Record<string, unknown>,
) {
  const response = await fetch("/api/groq", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ action, payload }),
  });

  if (!response.ok) {
    const error = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(error?.error ?? "Unable to generate insight.");
  }

  return (await response.json()) as T;
}

export default function InsightsPage() {
  const finance = useAppSelector((state) => state.finance);
  const budgets = useAppSelector((state) => state.budgets.items);
  const bills = useAppSelector((state) => state.bills.items);

  const [monthlySummary, setMonthlySummary] = useState("");
  const [anomalies, setAnomalies] = useState<AnomalyFinding[]>([]);
  const [recommendations, setRecommendations] = useState<
    BudgetRecommendation[]
  >([]);
  const [activeAction, setActiveAction] = useState<
    "summary" | "anomalies" | "advisor" | null
  >(null);

  const now = useMemo(() => new Date(), []);
  const currentMonthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(now);

  const currentMonthTransactions = useMemo(
    () =>
      finance.transactions.filter((transaction) =>
        isSameMonth(parseLedgerDate(transaction.date), now),
      ),
    [finance.transactions, now],
  );

  const totalIncome = currentMonthTransactions
    .filter((transaction) => transaction.isPositive)
    .reduce((acc, transaction) => acc + transaction.amount, 0);
  const totalSpending = currentMonthTransactions
    .filter((transaction) => !transaction.isPositive)
    .reduce((acc, transaction) => acc + transaction.amount, 0);
  const activeBudgets = budgets.length;
  const dueBills = bills.filter((bill) => bill.status === "due").length;

  const isBusy = activeAction !== null;

  const generateMonthlySummary = async () => {
    setActiveAction("summary");

    try {
      const data = await postGroqAgent<{ summary: string }>("monthly-summary", {
        openingBalance: finance.openingBalance,
        transactions: currentMonthTransactions,
      });

      setMonthlySummary(data.summary);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to generate summary.";
      toast.error(message);
    } finally {
      setActiveAction(null);
    }
  };

  const runAnomalyDetection = async () => {
    setActiveAction("anomalies");

    try {
      const data = await postGroqAgent<{ findings: AnomalyFinding[] }>(
        "anomaly-detection",
        {
          transactions: finance.transactions.slice(0, 80),
        },
      );

      setAnomalies(data.findings ?? []);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to detect anomalies.";
      toast.error(message);
    } finally {
      setActiveAction(null);
    }
  };

  const runBudgetAdvisor = async () => {
    setActiveAction("advisor");

    try {
      const data = await postGroqAgent<{
        recommendations: BudgetRecommendation[];
      }>("budget-advisor", {
        transactions: finance.transactions.slice(0, 120),
        budgets,
      });

      setRecommendations(data.recommendations ?? []);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to generate advice.";
      toast.error(message);
    } finally {
      setActiveAction(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-20 md:pb-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-(--color-text-primary)">Insights</h1>
        <p className="max-w-2xl text-sm leading-6 text-(--color-text-secondary)">
          Get a summary of your spending for {currentMonthLabel}.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl bg-(--color-surface) p-5 shadow-sm">
          <p className="text-sm font-medium text-(--color-text-muted)">
            Current Month Income
          </p>
          <p className="mt-2 text-2xl font-bold text-(--color-text-primary)">
            {formatCurrency(totalIncome)}
          </p>
        </div>
        <div className="rounded-xl bg-(--color-surface) p-5 shadow-sm">
          <p className="text-sm font-medium text-(--color-text-muted)">
            Current Month Spend
          </p>
          <p className="mt-2 text-2xl font-bold text-(--color-text-primary)">
            {formatCurrency(totalSpending)}
          </p>
        </div>
        <div className="rounded-xl bg-(--color-surface) p-5 shadow-sm">
          <p className="text-sm font-medium text-(--color-text-muted)">Budgets Monitored</p>
          <p className="mt-2 text-2xl font-bold text-(--color-text-primary)">
            {activeBudgets}
          </p>
        </div>
        <div className="rounded-xl bg-(--color-surface) p-5 shadow-sm">
          <p className="text-sm font-medium text-(--color-text-muted)">Bills Due</p>
          <p className="mt-2 text-2xl font-bold text-(--color-text-primary)">{dueBills}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-xl bg-(--color-surface) p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-(--color-text-primary)">
                Monthly Summary
              </h2>
              <p className="mt-1 text-sm leading-6 text-(--color-text-secondary)">
                See how your spending looked this month.
              </p>
            </div>
            <Button
              onClick={generateMonthlySummary}
              loading={activeAction === "summary"}
              loadingLabel="Generating"
              disabled={isBusy}
            >
              Summarize
            </Button>
          </div>

          <div className="mt-6 rounded-2xl bg-(--color-surface-muted) p-4">
            <p
              className={cn(
                "mt-2 text-sm leading-6 text-(--color-text-secondary)",
                // !monthlySummary && "italic",
              )}
            >
              {monthlySummary ||
                "Click above to get a breakdown of your spending this month."}
            </p>
          </div>
        </section>

        <section className="rounded-xl bg-(--color-surface) p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-(--color-text-primary)">
                Unusual Spending
              </h2>
              <p className="mt-1 text-sm leading-6 text-(--color-text-secondary)">
                Find transactions that seem out of the ordinary.
              </p>
            </div>
            <Button
              onClick={runAnomalyDetection}
              loading={activeAction === "anomalies"}
              loadingLabel="Scanning"
              disabled={isBusy}
            >
              Check for anomalies
            </Button>
          </div>

          <div className="mt-6 space-y-3">
            {anomalies.length > 0 ? (
              anomalies.map((finding) => (
                <div
                  key={`${finding.title}-${finding.reason}`}
                  className="rounded-2xl border border-(--color-border) p-4"
                >
                  <p className="text-sm font-bold text-(--color-text-primary)">
                    {finding.title}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-(--color-text-secondary)">
                    {finding.reason}
                  </p>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-(--color-primary-dark)">
                    Severity: {finding.severity}
                  </p>
                </div>
              ))
            ) : (
              <div className="rounded-2xl bg-(--color-surface-muted) p-4">
                <p className="text-sm leading-6 text-(--color-text-secondary)">
                  We&apos;ll flag anything that looks out of place in your
                  recent transactions.
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="rounded-xl bg-(--color-surface) p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-(--color-text-primary)">Budget Advice</h2>
              <p className="mt-1 text-sm leading-6 text-(--color-text-secondary)">
                Get personalized suggestions on how to adjust your budgets.
              </p>
            </div>
            <Button
              onClick={runBudgetAdvisor}
              loading={activeAction === "advisor"}
              loadingLabel="Analyzing"
              disabled={isBusy}
            >
              Get advice
            </Button>
          </div>

          <div className="mt-6 space-y-3">
            {recommendations.length > 0 ? (
              recommendations.map((recommendation) => (
                <div
                  key={`${recommendation.budget}-${recommendation.suggestedMaximum}`}
                  className="rounded-2xl border border-(--color-border) p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-bold text-(--color-text-primary)">
                      {recommendation.budget}
                    </p>
                    <p className="text-sm font-bold text-(--color-primary-dark)">
                      {formatCurrency(recommendation.suggestedMaximum)}
                    </p>
                  </div>
                  <p className="mt-1 text-sm leading-6 text-(--color-text-secondary)">
                    {recommendation.reason}
                  </p>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-(--color-text-muted)">
                    Confidence: {recommendation.confidence}
                  </p>
                </div>
              ))
            ) : (
              <div className="rounded-2xl bg-(--color-surface-muted) p-4">
                <p className="text-sm leading-6 text-(--color-text-secondary)">
                  Click above and we&apos;ll suggest ways to improve your budget
                  based on how you&apos;ve been spending.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
