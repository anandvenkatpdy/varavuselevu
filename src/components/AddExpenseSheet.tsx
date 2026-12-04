"use client";

import { useState, useEffect } from "react";
import ExpenseForm from "./ExpenseForm";

type Participant = { id: string; name: string };

export default function AddExpenseSheet({
  participants,
  currentUserId,
  groupId = null,
  returnTo,
  currency = "INR",
}: {
  participants: Participant[];
  currentUserId: string;
  groupId?: string | null;
  returnTo: string;
  currency?: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-5 z-40 w-14 h-14 rounded-full bg-emerald-700 text-white shadow-lg flex items-center justify-center hover:bg-emerald-800 active:scale-95 transition-transform"
        aria-label="Add expense"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-7 h-7">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      </button>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Bottom sheet */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-2xl shadow-xl transition-transform duration-300 ${
          open ? "translate-y-0" : "translate-y-full"
        }`}
        style={{ maxHeight: "min(92dvh, 92vh)" }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-zinc-200" />
        </div>

        <div className="flex items-center justify-between px-5 pb-3">
          <h2 className="text-lg font-bold text-zinc-900">Add expense</h2>
          <button
            onClick={() => setOpen(false)}
            className="text-zinc-400 hover:text-zinc-600 p-1"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div
          className="px-5 overflow-y-scroll"
          style={{
            height: "calc(92vh - 80px)",
            paddingBottom: "calc(2rem + env(safe-area-inset-bottom, 0px))",
            WebkitOverflowScrolling: "touch",
          }}
          onTouchMove={(e) => e.stopPropagation()}
        >
          <ExpenseForm
            participants={participants}
            currentUserId={currentUserId}
            groupId={groupId}
            returnTo={returnTo}
            currency={currency}
          />
        </div>
      </div>
    </>
  );
}
