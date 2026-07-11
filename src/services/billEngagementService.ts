import { supabase } from "@/integrations/supabase/client";
import { getDeviceId } from "@/lib/deviceId";

export type ReactionKind = "agree" | "disagree" | "like";

export interface BillReactionState {
  counts: Record<ReactionKind, number>;
  mine: Record<ReactionKind, boolean>;
}

export interface BillComment {
  id: string;
  bill_id: string;
  device_id: string;
  author_name: string | null;
  body: string;
  created_at: string;
}

export async function getReactionState(billId: string): Promise<BillReactionState> {
  const device = getDeviceId();
  const { data, error } = await supabase
    .from("bill_reactions")
    .select("kind, device_id")
    .eq("bill_id", billId);
  const counts: Record<ReactionKind, number> = { agree: 0, disagree: 0, like: 0 };
  const mine: Record<ReactionKind, boolean> = { agree: false, disagree: false, like: false };
  if (error || !data) return { counts, mine };
  for (const row of data as { kind: ReactionKind; device_id: string }[]) {
    if (row.kind in counts) counts[row.kind]++;
    if (row.device_id === device) mine[row.kind] = true;
  }
  return { counts, mine };
}

export async function toggleReaction(billId: string, kind: ReactionKind): Promise<void> {
  const device = getDeviceId();
  const { data: existing } = await supabase
    .from("bill_reactions")
    .select("id")
    .eq("bill_id", billId)
    .eq("device_id", device)
    .eq("kind", kind)
    .maybeSingle();
  if (existing) {
    await (supabase.rpc as unknown as (
      fn: string,
      args: Record<string, unknown>,
    ) => Promise<unknown>)("remove_bill_reaction", {
      _bill_id: billId,
      _device_id: device,
      _kind: kind,
    });
  } else {
    await supabase.from("bill_reactions").insert({ bill_id: billId, device_id: device, kind });
  }
}

export async function getComments(billId: string, limit = 100): Promise<BillComment[]> {
  const { data, error } = await supabase
    .from("bill_comments")
    .select("id, bill_id, device_id, author_name, body, created_at")
    .eq("bill_id", billId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return [];
  return (data ?? []) as BillComment[];
}

export async function postComment(
  billId: string,
  body: string,
  authorName?: string,
): Promise<BillComment | null> {
  const trimmed = body.trim();
  if (!trimmed) return null;
  const device = getDeviceId();
  const { data, error } = await supabase
    .from("bill_comments")
    .insert({
      bill_id: billId,
      device_id: device,
      body: trimmed.slice(0, 2000),
      author_name: authorName?.trim()?.slice(0, 60) || null,
    })
    .select()
    .single();
  if (error) return null;
  return data as BillComment;
}
