import { NextResponse, type NextRequest } from "next/server";

import { createClient } from "@/lib/supabase/server";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!UUID_PATTERN.test(id)) {
    return NextResponse.json({ error: "Invalid swap ID." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const { data: messages, error } = await supabase
    .from("swap_messages")
    .select("id, swap_id, sender_id, body, created_at")
    .eq("swap_id", id)
    .order("created_at", { ascending: true })
    .limit(200);

  if (error) {
    return NextResponse.json(
      {
        error:
          "Could not load messages. Make sure migration 0011_swap_messages.sql has been applied.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({ messages: messages ?? [] }, { status: 200 });
}
