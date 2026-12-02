import type { TransactionDto } from "@/types/apartment";
/** Group only approved ledger entries; payment notices never count as income. */
export function financeHistory(transactions: TransactionDto[]) {
  const lastDate =
    transactions
      .map((t) => t.date.slice(0, 10))
      .sort()
      .at(-1) ?? new Date().toISOString().slice(0, 10);
  const anchor = new Date(`${lastDate}T12:00:00`);
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(anchor.getFullYear(), anchor.getMonth() - 5 + index, 1, 12);
    const period = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const rows = transactions.filter((t) => t.status === "Approved" && t.date.startsWith(period));
    return {
      period,
      label: date.toLocaleDateString("tr-TR", { month: "short" }),
      income: rows.filter((t) => t.type === "Collection").reduce((sum, t) => sum + t.amount, 0),
      expense: rows.filter((t) => t.type === "Expense").reduce((sum, t) => sum + t.amount, 0),
    };
  });
}
