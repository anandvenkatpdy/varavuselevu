import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { joinGroupByTokenDirect } from "@/lib/actions/groups";

export default async function JoinGroupPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/join/${token}`);

  const group = await prisma.group.findUnique({
    where: { inviteToken: token },
    include: { members: { include: { user: true } } },
  });

  if (!group) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 pt-20 text-center">
        <div className="w-16 h-16 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-400 text-3xl">?</div>
        <h1 className="text-lg font-bold text-zinc-900">Invalid invite link</h1>
        <p className="text-sm text-zinc-500">This link has expired or doesn&apos;t exist.</p>
      </div>
    );
  }

  const alreadyMember = group.members.some((m) => m.userId === user.id);
  if (alreadyMember) redirect(`/groups/${group.id}`);

  return (
    <div className="flex flex-col items-center justify-center gap-6 pt-20 text-center">
      <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-2xl">
        {group.name[0].toUpperCase()}
      </div>
      <div>
        <h1 className="text-lg font-bold text-zinc-900">Join {group.name}?</h1>
        <p className="text-sm text-zinc-500 mt-1">
          {group.members.length} member{group.members.length !== 1 ? "s" : ""} already in this group
        </p>
      </div>
      <form action={joinGroupByTokenDirect}>
        <input type="hidden" name="token" value={token} />
        <button
          type="submit"
          className="rounded-xl bg-emerald-700 px-8 py-3 text-base font-semibold text-white hover:bg-emerald-800"
        >
          Join group
        </button>
      </form>
    </div>
  );
}
