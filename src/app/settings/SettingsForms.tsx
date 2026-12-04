"use client";

import { useActionState } from "react";
import { updateName, updatePassword } from "@/lib/actions/settings";

export function NameForm({ currentName }: { currentName: string }) {
  const [state, formAction, pending] = useActionState(updateName, { error: null });

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div>
        <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide mb-1 block">
          Display name
        </label>
        <input
          name="name"
          required
          defaultValue={currentName}
          className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-600 outline-none"
        />
      </div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.success && <p className="text-sm text-emerald-700">Name updated.</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white disabled:opacity-60"
      >
        {pending ? "Saving…" : "Update name"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, formAction, pending] = useActionState(updatePassword, { error: null });

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div>
        <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide mb-1 block">
          Current password
        </label>
        <input
          name="currentPassword"
          type="password"
          required
          className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-600 outline-none"
        />
      </div>
      <div>
        <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide mb-1 block">
          New password
        </label>
        <input
          name="newPassword"
          type="password"
          required
          minLength={6}
          className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-600 outline-none"
        />
      </div>
      <div>
        <label className="text-xs font-medium text-zinc-400 uppercase tracking-wide mb-1 block">
          Confirm new password
        </label>
        <input
          name="confirmPassword"
          type="password"
          required
          className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-base focus:border-emerald-600 outline-none"
        />
      </div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.success && <p className="text-sm text-emerald-700">Password updated.</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white disabled:opacity-60"
      >
        {pending ? "Saving…" : "Update password"}
      </button>
    </form>
  );
}
