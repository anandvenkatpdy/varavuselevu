"use client";

import { useState } from "react";
import { generateGroupInvite } from "@/lib/actions/groups";

export default function InviteButton({
  groupId,
  inviteToken,
}: {
  groupId: string;
  inviteToken: string | null;
}) {
  const [copied, setCopied] = useState(false);

  const link = inviteToken
    ? `${window?.location?.origin ?? ""}/join/${inviteToken}`
    : null;

  async function copy() {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (inviteToken) {
    return (
      <button
        onClick={copy}
        className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700 hover:bg-emerald-100 w-full"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4 shrink-0">
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
        {copied ? "Link copied!" : "Copy invite link"}
      </button>
    );
  }

  return (
    <form action={generateGroupInvite}>
      <input type="hidden" name="groupId" value={groupId} />
      <button
        type="submit"
        className="flex items-center gap-2 rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-600 hover:bg-zinc-50 w-full"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4 shrink-0">
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
        Generate invite link
      </button>
    </form>
  );
}
