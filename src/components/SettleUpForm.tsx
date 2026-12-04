"use client";

import { useActionState } from "react";
import { recordPayment } from "@/lib/actions/payments";

type Participant = { id: string; name: string };

export default function SettleUpForm({
  participants,
  currentUserId,
  defaultFromId,
  defaultToId,
  defaultAmount,
  groupId = null,
  returnTo,
  currency = "INR",
}: {
  participants: Participant[];
  currentUserId: string;
  defaultFromId?: string;
  defaultToId?: string;
  defaultAmount?: number;
  groupId?: string | null;
  returnTo: string;
  currency?: string;
}) {
  const [state, formAction, pending] = useActionState(recordPayment, { error: null });
  const label = (id: string) => (id === currentUserId ? "You" : participants.find((p) => p.id === id)?.name ?? "");

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="returnTo" value={returnTo} />
      <input type="hidden" name="currency" value={currency} />
      {groupId && <input type="hidden" name="groupId" value={groupId} />}

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide">From</label>
          <select
            name="fromUserId"
            defaultValue={defaultFromId ?? currentUserId}
            className="rounded-xl border border-zinc-200 px-3 py-3 text-sm bg-white focus:border-emerald-600 outline-none"
          >
            {participants.map((p) => (
              <option key={p.id} value={p.id}>{label(p.id)}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide">To</label>
          <select
            name="toUserId"
            defaultValue={defaultToId ?? participants.find((p) => p.id !== currentUserId)?.id}
            className="rounded-xl border border-zinc-200 px-3 py-3 text-sm bg-white focus:border-emerald-600 outline-none"
          >
            {participants.map((p) => (
              <option key={p.id} value={p.id}>{label(p.id)}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide">Amount (₹)</label>
        <input
          name="amount"
          type="number"
          step="0.01"
          min="0.01"
          required
          defaultValue={defaultAmount !== undefined ? defaultAmount.toFixed(2) : undefined}
          className="rounded-xl border border-zinc-200 px-3 py-3 text-base focus:border-emerald-600 outline-none"
          placeholder="0.00"
          inputMode="decimal"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide">Note (optional)</label>
        <input
          name="note"
          className="rounded-xl border border-zinc-200 px-3 py-3 text-sm focus:border-emerald-600 outline-none"
          placeholder="Cash, UPI…"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-emerald-700 py-3 text-base font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
      >
        {pending ? "Recording…" : "Record payment"}
      </button>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
    </form>
  );
}
