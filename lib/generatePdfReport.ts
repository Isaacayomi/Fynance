import jsPDF from "jspdf";
import { autoTable } from "jspdf-autotable";
import type { Transaction } from "@/types";
import { formatCurrency } from "@/lib/utils";

type ReportProps = {
  transactions: Transaction[];
  userDisplayName: string;
  userEmail: string;
  openingBalance: number;
  generatedAt: string;
};

function getSignedAmount(t: Transaction) {
  return t.isPositive ? t.amount : -t.amount;
}

const TABLE_OPTS = {
  theme: "plain" as const,
  headStyles: {
    fontStyle: "bold" as const,
    fontSize: 9,
    textColor: [105, 104, 104] as [number, number, number],
    fillColor: [248, 244, 240] as [number, number, number],
    cellPadding: { top: 4, bottom: 4, left: 4, right: 4 },
  },
  bodyStyles: {
    fontSize: 9,
    textColor: [32, 31, 36] as [number, number, number],
    cellPadding: { top: 3, bottom: 3, left: 4, right: 4 },
  },
  styles: {
    lineColor: [231, 224, 216] as [number, number, number],
    lineWidth: 0.2,
  },
};

export function downloadTransactionReport({
  transactions,
  userDisplayName,
  userEmail,
  openingBalance,
  generatedAt,
}: ReportProps) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  let cursorY = margin;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(32, 31, 36);
  doc.text("fynance", margin, cursorY);
  cursorY += 10;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(105, 104, 104);
  doc.text("Transaction Report", margin, cursorY);
  cursorY += 5;

  doc.setFontSize(8);
  doc.text(`Generated: ${generatedAt}`, margin, cursorY);
  cursorY += 4;
  doc.text(`User: ${userDisplayName} (${userEmail})`, margin, cursorY);
  cursorY += 12;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(32, 31, 36);
  doc.text("Summary", margin, cursorY);
  cursorY += 8;

  const totalIncome = transactions
    .filter((t) => t.isPositive)
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions
    .filter((t) => !t.isPositive)
    .reduce((sum, t) => sum + t.amount, 0);
  const net = totalIncome - totalExpenses;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(105, 104, 104);
  const summaryLines = [
    `Total Income:    ${formatCurrency(totalIncome)}`,
    `Total Expenses:  ${formatCurrency(totalExpenses)}`,
    `Net Cash Flow:   ${formatCurrency(net)}`,
    `Transaction Count: ${transactions.length}`,
    `Opening Balance: ${formatCurrency(openingBalance)}`,
  ];

  for (const line of summaryLines) {
    doc.text(line, margin, cursorY);
    cursorY += 5;
  }
  cursorY += 6;

  const categoryMap = new Map<string, number>();
  for (const t of transactions) {
    const signed = getSignedAmount(t);
    categoryMap.set(t.category, (categoryMap.get(t.category) ?? 0) + signed);
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(32, 31, 36);
  doc.text("Category Breakdown", margin, cursorY);
  cursorY += 8;

  const categoryRows = Array.from(categoryMap.entries())
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .map(([name, amount]) => [name, formatCurrency(amount)]);

  autoTable(doc, {
    startY: cursorY,
    head: [["Category", "Amount"]],
    body: categoryRows,
    ...TABLE_OPTS,
    columns: [
      { header: "Category", dataKey: "category" },
      { header: "Amount", dataKey: "amount" },
    ],
    columnStyles: {
      0: { cellWidth: "auto" },
      1: { cellWidth: 50, halign: "right" as const },
    },
    tableWidth: pageWidth - margin * 2,
    margin: { left: margin, right: margin },
  });

  cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;

  const sorted = [...transactions].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );
  let runningBalance = openingBalance;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(32, 31, 36);
  doc.text("Transaction Detail", margin, cursorY);
  cursorY += 8;

  const detailRows = sorted.map((t) => {
    runningBalance += getSignedAmount(t);
    return [
      t.date,
      t.name,
      t.category,
      formatCurrency(getSignedAmount(t)),
      formatCurrency(runningBalance),
    ];
  });

  autoTable(doc, {
    startY: cursorY,
    head: [["Date", "Name", "Category", "Amount", "Running Balance"]],
    body: detailRows,
    ...TABLE_OPTS,
    columns: [
      { header: "Date", dataKey: "date" },
      { header: "Name", dataKey: "name" },
      { header: "Category", dataKey: "category" },
      { header: "Amount", dataKey: "amount" },
      { header: "Running Balance", dataKey: "balance" },
    ],
    columnStyles: {
      0: { cellWidth: 30 },
      1: { cellWidth: "auto" },
      2: { cellWidth: 35 },
      3: { cellWidth: 35, halign: "right" as const },
      4: { cellWidth: 35, halign: "right" as const },
    },
    tableWidth: pageWidth - margin * 2,
    margin: { left: margin, right: margin },
    bodyStyles: {
      fontSize: 8,
      textColor: [32, 31, 36] as [number, number, number],
      cellPadding: { top: 3, bottom: 3, left: 4, right: 4 },
    },
    headStyles: {
      fontStyle: "bold" as const,
      fontSize: 8,
      textColor: [105, 104, 104] as [number, number, number],
      fillColor: [248, 244, 240] as [number, number, number],
      cellPadding: { top: 4, bottom: 4, left: 4, right: 4 },
    },
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(160, 160, 160);
  doc.text(
    `Generated on ${generatedAt} — fynance personal finance tracker`,
    margin,
    doc.internal.pageSize.getHeight() - 10,
  );

  doc.save(`transaction-report-${generatedAt.replace(/[/,:\s]/g, "-")}.pdf`);
}
