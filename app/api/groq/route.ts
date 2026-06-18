import { NextResponse } from "next/server";

export const runtime = "nodejs";

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "llama-3.3-70b-versatile";

type AgentAction =
  | "suggest-category"
  | "monthly-summary"
  | "anomaly-detection"
  | "budget-advisor";

type TransactionRecord = {
  name: string;
  category: string;
  date: string;
  amount: number;
  isPositive: boolean;
};

type BudgetRecord = {
  name: string;
  value: number;
  maximum: number;
  color?: string;
};

type SuggestCategoryPayload = {
  name: string;
  amount?: string | number;
  isPositive?: boolean;
  existingCategories?: string[];
};

type SummaryPayload = {
  transactions?: TransactionRecord[];
  openingBalance?: number;
};

type AnomalyPayload = {
  transactions?: TransactionRecord[];
};

type BudgetAdvisorPayload = {
  transactions?: TransactionRecord[];
  budgets?: BudgetRecord[];
};

type AgentRequestBody = {
  action?: AgentAction;
  payload?: SuggestCategoryPayload | SummaryPayload | AnomalyPayload | BudgetAdvisorPayload;
};

function requireGroqApiKey() {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not configured.");
  }

  return apiKey;
}

function extractJsonObject<T>(content: string) {
  const trimmed = content.trim();

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const match = trimmed.match(/\{[\s\S]*\}/);

    if (match) {
      return JSON.parse(match[0]) as T;
    }
  }

  throw new Error("Groq did not return valid JSON.");
}

async function callGroq(prompt: string) {
  const apiKey = requireGroqApiKey();

  const response = await fetch(GROQ_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You are a careful personal finance assistant. Return valid JSON only.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Groq request failed with ${response.status}: ${errorText.slice(0, 200)}`,
    );
  }

  const data = (await response.json()) as {
    choices?: Array<{
      message?: {
        content?: string | null;
      };
    }>;
  };

  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("Groq returned an empty response.");
  }

  return extractJsonObject<Record<string, unknown>>(content);
}

function serializeTransactions(transactions: TransactionRecord[] = []) {
  return transactions
    .map(
      (transaction) =>
        `- ${transaction.date}: ${transaction.name} | ${transaction.category} | ${transaction.isPositive ? "+" : "-"}${transaction.amount}`,
    )
    .join("\n");
}

function serializeBudgets(budgets: BudgetRecord[] = []) {
  return budgets
    .map(
      (budget) =>
        `- ${budget.name}: spent ${budget.value} of ${budget.maximum}`,
    )
    .join("\n");
}

function getString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function getNumber(value: unknown, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function getStringArray(value: unknown) {
  return Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === "string")
    : [];
}

export async function POST(request: Request) {
  let body: AgentRequestBody;

  try {
    body = (await request.json()) as AgentRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  try {
    switch (body.action) {
      case "suggest-category": {
        const payload = body.payload as SuggestCategoryPayload | undefined;
        const existingCategories = getStringArray(
          payload?.existingCategories,
        ).join(", ");

        const result = await callGroq(`
Suggest a likely category for this personal finance transaction.

Return JSON with this exact shape:
{ "category": "Dining Out", "reason": "Short explanation" }

Transaction:
Name: ${getString(payload?.name)}
Amount: ${getNumber(payload?.amount)}
Type: ${payload?.isPositive ? "Income" : "Expense"}
Existing categories: ${existingCategories || "None"}

Prefer an existing category if it fits naturally. Keep the reason short and helpful.
`);

        return NextResponse.json({
          suggestion: {
            category: getString(result.category, "Miscellaneous"),
            reason: getString(result.reason, "Suggested from the transaction name."),
          },
        });
      }

      case "monthly-summary": {
        const payload = body.payload as SummaryPayload | undefined;
        const result = await callGroq(`
Write a concise natural-language summary of this user's spending for the current month.

Return JSON with this exact shape:
{ "summary": "..." }

Context:
Opening balance: ${getNumber(payload?.openingBalance)}
Transactions:
${serializeTransactions(payload?.transactions ?? [])}

Focus on income, expenses, standout categories, and any notable changes.
`);

        return NextResponse.json({
          summary: getString(
            result.summary,
            "There is not enough data yet to generate a summary.",
          ),
        });
      }

      case "anomaly-detection": {
        const payload = body.payload as AnomalyPayload | undefined;
        const result = await callGroq(`
Find transactions that look unusual compared to the user's history.

Return JSON with this exact shape:
{
  "findings": [
    {
      "title": "Unexpected grocery spend",
      "reason": "Why it stands out",
      "severity": "low"
    }
  ]
}

Transactions:
${serializeTransactions(payload?.transactions ?? [])}

Flag unusually large amounts, repeated transactions, or category spikes.
If nothing stands out, return an empty findings array.
`);

        const findings = Array.isArray(result.findings)
          ? result.findings
              .map((entry) => ({
                title: getString(
                  (entry as Record<string, unknown>).title,
                  "Unusual transaction",
                ),
                reason: getString(
                  (entry as Record<string, unknown>).reason,
                  "This transaction looks unusual compared to the rest of the history.",
                ),
                severity: getString(
                  (entry as Record<string, unknown>).severity,
                  "medium",
                ),
              }))
              .slice(0, 6)
          : [];

        return NextResponse.json({ findings });
      }

      case "budget-advisor": {
        const payload = body.payload as BudgetAdvisorPayload | undefined;
        const result = await callGroq(`
Suggest budget adjustments based on spending patterns.

Return JSON with this exact shape:
{
  "recommendations": [
    {
      "budget": "Dining Out",
      "reason": "Why this budget should change",
      "suggestedMaximum": 250,
      "confidence": "medium"
    }
  ]
}

Budgets:
${serializeBudgets(payload?.budgets ?? [])}

Transactions:
${serializeTransactions(payload?.transactions ?? [])}

Make recommendations practical and tied to observed spending.
If there is no clear adjustment, return an empty recommendations array.
`);

        const recommendations = Array.isArray(result.recommendations)
          ? result.recommendations
              .map((entry) => ({
                budget: getString(
                  (entry as Record<string, unknown>).budget,
                  "Budget",
                ),
                reason: getString(
                  (entry as Record<string, unknown>).reason,
                  "No recommendation provided.",
                ),
                suggestedMaximum: getNumber(
                  (entry as Record<string, unknown>).suggestedMaximum,
                  0,
                ),
                confidence: getString(
                  (entry as Record<string, unknown>).confidence,
                  "medium",
                ),
              }))
              .slice(0, 6)
          : [];

        return NextResponse.json({ recommendations });
      }

      default:
        return NextResponse.json(
          { error: "Unsupported agent action." },
          { status: 400 },
        );
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to process the request.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
