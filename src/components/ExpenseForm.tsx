"use client";

import { useActionState, useState } from "react";
import { createExpense, updateExpense } from "@/lib/actions/expenses";

type Participant = { id: string; name: string };

export type ExpenseInitialValues = {
  description: string;
  amount: string;
  category: string;
  splitType: string;
  paidById: string;
  date: string;
  participantIds: string[];
  splitValues?: Record<string, string>;
};

const CATEGORIES = [
  ["GENERAL", "🧾", "General"],
  ["FOOD", "🍽️", "Food"],
  ["GROCERIES", "🛒", "Groceries"],
  ["TRANSPORT", "🚗", "Transport"],
  ["HOUSING", "🏠", "Housing"],
  ["UTILITIES", "💡", "Utilities"],
  ["ENTERTAINMENT", "🎬", "Fun"],
  ["TRAVEL", "✈️", "Travel"],
  ["SHOPPING", "🛍️", "Shopping"],
  ["HEALTH", "💊", "Health"],
  ["OTHER", "📦", "Other"],
] as const;

const SPLIT_TYPES = [
  ["EQUAL", "Equally"],
  ["EXACT", "By amount"],
  ["PERCENT", "By %"],
  ["SHARES", "By shares"],
] as const;

export default function ExpenseForm({
  participants,
  currentUserId,
  groupId = null,
  returnTo,
  currency = "INR",
  expenseId,
  initialValues,
}: {
  participants: Participant[];
  currentUserId: string;
  groupId?: string | null;
  returnTo: string;
  currency?: string;
  expenseId?: string;
  initialValues?: ExpenseInitialValues;
}) {
  const isEdit = !!expenseId;
  const [state, formAction, pending] = useActionState(
    isEdit ? updateExpense : createExpense,
    { error: null }
  );
  const [splitType, setSplitType] = useState<string>(initialValues?.splitType ?? "EQUAL");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    new Set(initialValues?.participantIds ?? participants.map((p) => p.id))
  );
  const [splitValues, setSplitValues] = useState<Record<string, string>>(
    initialValues?.splitValues ?? {}
  );
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [amount, setAmount] = useState(initialValues?.amount ?? "");
  const [paidById, setPaidById] = useState(initialValues?.paidById ?? currentUserId);
  const [category, setCategory] = useState(initialValues?.category ?? "GENERAL");
  const [date, setDate] = useState(initialValues?.date ?? new Date().toISOString().slice(0, 10));
  const [submitCount, setSubmitCount] = useState(0);

  const toggleParticipant = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selected = participants.filter((p) => selectedIds.has(p.id));
  const defaultSplitValue = splitType === "SHARES" ? "1" : "0";

  return (
    <form
      action={formAction}
      onSubmit={() => setSubmitCount((c) => c + 1)}
      className="flex flex-col gap-5"
    >
      <input type="hidden" name="returnTo" value={returnTo} />
      {groupId && <input type="hidden" name="groupId" value={groupId} />}
      {expenseId && <input type="hidden" name="expenseId" value={expenseId} />}

      {/* Amount — big and prominent */}
      <div className="flex flex-col items-center gap-1">
        <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide">Amount (₹)</label>
        <input
          key={submitCount}
          name="amount"
          type="number"
          step="0.01"
          min="0.01"
          required
          defaultValue={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="text-4xl font-bold text-center w-full border-b-2 border-zinc-200 focus:border-emerald-600 outline-none pb-2 bg-transparent"
          placeholder="0"
          inputMode="decimal"
        />
      </div>

      {/* Description */}
      <div>
        <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide mb-1 block">What for?</label>
        <input
          key={submitCount}
          name="description"
          required
          defaultValue={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-600 outline-none"
          placeholder="Dinner, petrol, movie tickets…"
        />
      </div>

      {/* Category chips */}
      <div>
        <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide mb-2 block">Category</label>
        <input type="hidden" name="category" value={category} />
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {CATEGORIES.map(([value, emoji, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setCategory(value)}
              className={`flex-shrink-0 flex flex-col items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                category === value
                  ? "bg-emerald-700 text-white"
                  : "bg-zinc-100 text-zinc-600"
              }`}
            >
              <span className="text-lg">{emoji}</span>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Paid by + Date row */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide mb-1 block">Paid by</label>
          <select
            key={submitCount}
            name="paidById"
            defaultValue={paidById}
            onChange={(e) => setPaidById(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 px-3 py-3 text-sm focus:border-emerald-600 outline-none bg-white"
          >
            {participants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id === currentUserId ? "You" : p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide mb-1 block">Date</label>
          <input
            key={submitCount}
            name="date"
            type="date"
            defaultValue={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 px-3 py-3 text-sm focus:border-emerald-600 outline-none"
          />
        </div>
      </div>

      {/* Split type */}
      <div>
        <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide mb-2 block">Split</label>
        <div className="grid grid-cols-4 gap-1 bg-zinc-100 rounded-xl p-1">
          {SPLIT_TYPES.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setSplitType(value)}
              className={`py-2 rounded-lg text-xs font-medium transition-colors ${
                splitType === value ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <input type="hidden" name="splitType" value={splitType} />
      </div>

      {/* Participants (groups only) */}
      {participants.length > 2 && (
        <div>
          <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide mb-2 block">Split between</label>
          <div className="flex flex-wrap gap-2">
            {participants.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => toggleParticipant(p.id)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  selectedIds.has(p.id) ? "bg-emerald-700 text-white" : "bg-zinc-100 text-zinc-500"
                }`}
              >
                {p.id === currentUserId ? "You" : p.name}
              </button>
            ))}
          </div>
          {participants.map((p) =>
            selectedIds.has(p.id) ? (
              <input key={p.id} type="hidden" name="participantIds" value={p.id} />
            ) : null
          )}
        </div>
      )}
      {participants.length <= 2 &&
        participants.map((p) => (
          <input key={p.id} type="hidden" name="participantIds" value={p.id} />
        ))}

      {/* Custom split values */}
      {splitType !== "EQUAL" && (
        <div>
          <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide mb-2 block">
            {splitType === "EXACT" ? "Amount each" : splitType === "PERCENT" ? "Percent each" : "Shares each"}
          </label>
          <div className="flex flex-col gap-2">
            {selected.map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className="text-sm font-medium text-zinc-700 w-20 shrink-0">
                  {p.id === currentUserId ? "You" : p.name}
                </span>
                <input
                  key={submitCount}
                  type="number"
                  step={splitType === "SHARES" ? "1" : "0.01"}
                  min="0"
                  name={`value_${p.id}`}
                  defaultValue={splitValues[p.id] ?? defaultSplitValue}
                  onChange={(e) =>
                    setSplitValues((prev) => ({ ...prev, [p.id]: e.target.value }))
                  }
                  className="flex-1 rounded-xl border border-zinc-200 px-3 py-2 text-sm focus:border-emerald-600 outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-emerald-700 py-4 text-base font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
      >
        {pending ? "Saving…" : isEdit ? "Save changes" : "Add expense"}
      </button>
    </form>
  );
}
