import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getNotifications } from "@/lib/notifications/queries";
import { NOTIFICATIONS_ENABLED } from "@/lib/notifications/config"; //disable notification bell

// Never cache: the bell polls this to pick up new notifications
export const dynamic = "force-dynamic";

export async function GET() {
  // Feature switched off: behave as if this endpoint doesn't exist
  if (!NOTIFICATIONS_ENABLED) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  return NextResponse.json(await getNotifications(user.id), {
    headers: { "Cache-Control": "no-store" },
  });
}
