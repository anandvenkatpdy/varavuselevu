"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireCurrentUser } from "@/lib/auth";
import { toCents, formatMoney } from "@/lib/money";
import { sendPushToUser } from "@/lib/push";
import type { ActionState } from "./types";

export async function recordPayment(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const me = await requireCurrentUser();

  const fromUserId = String(formData.get("fromUserId") ?? "");
  const toUserId = String(formData.get("toUserId") ?? "");
  const amount = parseFloat(String(formData.get("amount") ?? ""));
  const currency = String(formData.get("currency") ?? "INR");
  const note = String(formData.get("note") ?? "").trim() || null;
  const groupId = (String(formData.get("groupId") ?? "") || null) as
    | string
    | null;
  const returnTo = String(formData.get("returnTo") ?? "/dashboard");

  if (!fromUserId || !toUserId || fromUserId === toUserId) {
    return { error: "Choose two different people." };
  }
  if (!amount || amount <= 0) {
    return { error: "Amount must be greater than 0." };
  }

  await prisma.payment.create({
    data: {
      fromUserId,
      toUserId,
      amountCents: toCents(amount),
      currency,
      note,
      groupId,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/friends");
  revalidatePath("/groups");
  if (groupId) revalidatePath(`/groups/${groupId}`);
  revalidatePath(returnTo);

  // notify recipient
  const senderName = me?.name ?? "Someone";
  await sendPushToUser(toUserId, {
    title: "Payment received",
    body: `${senderName} paid you ${formatMoney(toCents(amount))}`,
    url: groupId ? `/groups/${groupId}` : "/dashboard",
  }).catch(() => {});

  redirect(returnTo);
}

export async function recordPaymentDirect(formData: FormData): Promise<void> {
  await recordPayment({ error: null }, formData);
}

export async function deletePayment(formData: FormData): Promise<void> {
  const me = await requireCurrentUser();
  const id = String(formData.get("id") ?? "");
  const returnTo = String(formData.get("returnTo") ?? "/dashboard");

  const payment = await prisma.payment.findUnique({ where: { id } });
  if (!payment) return;

  const isParticipant = payment.fromUserId === me.id || payment.toUserId === me.id;
  const isGroupMember = payment.groupId
    ? await prisma.groupMember.findFirst({ where: { groupId: payment.groupId, userId: me.id } })
    : null;
  if (!isParticipant && !isGroupMember) return;

  await prisma.payment.delete({ where: { id } });

  revalidatePath("/dashboard");
  revalidatePath("/friends");
  revalidatePath("/groups");
  if (payment.groupId) revalidatePath(`/groups/${payment.groupId}`);
  revalidatePath(returnTo);

  redirect(returnTo);
}
