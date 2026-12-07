"use client";

import { useRef } from "react";

export default function SettleButton({
  fromUserId,
  toUserId,
  amountCents,
  currency,
  groupId,
  returnTo,
  action,
}: {
  fromUserId: string;
  toUserId: string;
  amountCents: number;
  currency: string;
  groupId: string;
  returnTo: string;
  action: (formData: FormData) => Promise<void>;
}) {
  const submitted = useRef(false);

  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (submitted.current) {
          e.preventDefault();
          return;
        }
        submitted.current = true;
        const btn = e.currentTarget.querySelector("button");
        if (btn) btn.disabled = true;
      }}
    >
      <input type="hidden" name="fromUserId" value={fromUserId} />
      <input type="hidden" name="toUserId" value={toUserId} />
      <input type="hidden" name="amount" value={(amountCents / 100).toString()} />
      <input type="hidden" name="currency" value={currency} />
      <input type="hidden" name="groupId" value={groupId} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <button
        type="submit"
        className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
      >
        Settle
      </button>
    </form>
  );
}
