import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { NotificationItem } from "./types";

export type NotificationsData = { items: NotificationItem[]; unread: number };

/** The latest notifications for a user, plus how many are unread. */
export async function getNotifications(userId: string): Promise<NotificationsData> {
  const supabase = await createClient();

  const [listRes, countRes] = await Promise.all([
    supabase
      .from("notifications")
      .select("id, title, body, request_id, read_at, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .is("read_at", null),
  ]);

  if (listRes.error || countRes.error) {
    console.error("Could not load notifications:", listRes.error?.message, countRes.error?.message);
  }

  return {
    items: (listRes.data ?? []) as NotificationItem[],
    unread: countRes.count ?? 0,
  };
}
