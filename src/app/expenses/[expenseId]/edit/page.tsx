import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ExpenseForm from "@/components/ExpenseForm";
import type { ExpenseInitialValues } from "@/components/ExpenseForm";

export default async function EditExpensePage({
  params,
  searchParams,
}: {
  params: Promise<{ expenseId: string }>;
  searchParams: Promise<{ returnTo?: string }>;
}) {
  const { expenseId } = await params;
  const { returnTo } = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const expense = await prisma.expense.findUnique({
    where: { id: expenseId },
    include: {
      shares: true,
      group: { include: { members: { include: { user: true } } } },
    },
  });
  if (!expense) notFound();

  let participants: { id: string; name: string }[];
  if (expense.group) {
    participants = expense.group.members.map((m) => ({ id: m.userId, name: m.user.name }));
  } else {
    const shareUserIds = expense.shares.map((s) => s.userId);
    const users = await prisma.user.findMany({ where: { id: { in: shareUserIds } } });
    participants = users.map((u) => ({ id: u.id, name: u.name }));
  }

  const back = typeof returnTo === "string" ? returnTo : expense.group ? `/groups/${expense.groupId}` : "/dashboard";

  const initialValues: ExpenseInitialValues = {
    description: expense.description,
    amount: (expense.amountCents / 100).toFixed(2),
    category: expense.category,
    splitType: expense.splitType,
    paidById: expense.paidById,
    date: expense.date.toISOString().slice(0, 10),
    participantIds: expense.shares.map((s) => s.userId),
    splitValues: Object.fromEntries(
      expense.shares.map((s) => [
        s.userId,
        expense.splitType === "EQUAL"
          ? ""
          : expense.splitType === "EXACT"
          ? (s.shareCents / 100).toFixed(2)
          : String(s.rawInput ?? ""),
      ])
    ),
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <Link href={back} className="text-zinc-400 hover:text-zinc-600">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-lg font-bold text-zinc-900">Edit expense</h1>
      </div>

      <div className="rounded-2xl bg-white border border-zinc-100 p-4">
        <ExpenseForm
          participants={participants}
          currentUserId={user.id}
          groupId={expense.groupId}
          returnTo={back}
          expenseId={expenseId}
          initialValues={initialValues}
        />
      </div>
    </div>
  );
}
